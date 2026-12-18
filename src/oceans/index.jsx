import 'babel-polyfill';
import $ from 'jquery';
import './assetPath';
import {Modes} from './constants';
import {queryStrFor} from './helpers';
import {initAll} from './init';
import Sounds from './Sounds';
import {getState} from './state';
import {stopTypingSounds} from '@ml/oceans/components/common/Guide';

const VALID_MODES = [
  'fishvtrash',
  'creaturesvtrashdemo',
  'creaturesvtrash',
  'short',
  'long'
];

const MAIN_SEQUENCE = [
  'fishvtrash',
  'creaturesvtrashdemo',
  'creaturesvtrash',
  'short'
];

const MODE_LABELS = {
  fishvtrash: 'Chặng 1: Cá & Rác',
  creaturesvtrashdemo: 'Chặng 2.1: AI nhận nhầm',
  creaturesvtrash: 'Chặng 2.2: Sinh vật biển',
  short: 'Chặng 2.3: Màu & Dáng',
  long: 'Phần Mở rộng'
};

const COMPLETED_STORAGE_KEY = 'kdc_oceans_completed_modes';

const requestedMode = queryStrFor('mode');
let currentAppMode = VALID_MODES.includes(requestedMode)
  ? requestedMode
  : 'fishvtrash';
const currentGuides = queryStrFor('guides');
let textToSpeechLocale = queryStrFor('tts');
let canvas, backgroundCanvas;
let soundsInstance = null;
let isMuted = false;
let pendingSwitchMode = null;
let completedModes = loadCompletedModes();

function loadCompletedModes() {
  try {
    const raw = window.sessionStorage.getItem(COMPLETED_STORAGE_KEY);
    if (!raw) {
      return new Set();
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter(mode => VALID_MODES.includes(mode)));
    }
  } catch (e) {
    // Ignore storage errors (e.g., Safari private browsing restrictions).
  }
  return new Set();
}

function saveCompletedModes() {
  try {
    window.sessionStorage.setItem(
      COMPLETED_STORAGE_KEY,
      JSON.stringify(Array.from(completedModes))
    );
  } catch (e) {
    // Ignore storage errors.
  }
}

function markModeCompleted(mode) {
  if (!VALID_MODES.includes(mode)) {
    return;
  }
  completedModes.add(mode);
  saveCompletedModes();
  updateStageNavigationUI();
}

function updateStageNavigationUI() {
  $('.stage-btn').each(function() {
    const $btn = $(this);
    const mode = $btn.attr('data-mode');
    const code = $btn.attr('data-code') || '';
    const title = $btn.attr('data-title') || MODE_LABELS[mode] || '';
    const isActive = mode === currentAppMode;
    const isCompleted = completedModes.has(mode);

    $btn.toggleClass('completed', isCompleted);

    if (isActive) {
      $btn.attr('aria-current', 'step');
    } else {
      $btn.removeAttr('aria-current');
    }

    const $badge = $btn.find('.stage-badge');
    if ($badge.length) {
      $badge.text(isCompleted ? '✓' : code);
    }

    const statusSuffix = isCompleted ? ' (đã hoàn thành)' : '';
    $btn.attr('aria-label', `${title}${statusSuffix}`);
  });

  $('.stepper-connector').each(function() {
    const afterMode = $(this).attr('data-after-mode');
    $(this).toggleClass('completed', completedModes.has(afterMode));
  });
}

function updateSoundToggleUI() {
  const $btn = $('#sound-toggle');
  $btn.toggleClass('muted', isMuted);
  $btn.attr('aria-pressed', String(isMuted));
  $btn.attr('aria-label', isMuted ? 'Bật âm thanh' : 'Tắt âm thanh');
  $btn.attr('title', isMuted ? 'Bật âm thanh' : 'Tắt âm thanh');
  $btn.find('.sound-icon').text(isMuted ? '🔇' : '🔊');
}

function closeDialogSafely(dialogEl) {
  if (dialogEl && dialogEl.open) {
    dialogEl.close();
  }
}

function openCompletionDialog() {
  const dialog = document.getElementById('completion-dialog');
  if (!dialog) {
    return;
  }
  const isExtra = currentAppMode === 'long';
  $('#btn-try-extra').toggle(!isExtra);
  $('#completion-desc').text(
    isExtra
      ? 'Bạn đã hoàn thành cả phần Mở rộng! Qua thử nghiệm này, bạn có thể thấy AI phản ánh trực tiếp góc nhìn và dữ liệu mà con người đã dạy cho nó.'
      : 'Bạn đã hoàn thành cả 2 chặng Giải cứu đại dương: gán nhãn dữ liệu huấn luyện AI phân loại Cá – Rác, bổ sung dữ liệu Sinh vật biển và thử nghiệm tiêu chí Màu sắc – Hình dáng!'
  );
  if (!dialog.open) {
    dialog.showModal();
  }
}

function hasUnsavedTrainingProgress() {
  const state = getState();
  if (!state) {
    return false;
  }
  const labeledCount = (state.yesCount || 0) + (state.noCount || 0);
  return state.currentMode === Modes.Training && labeledCount > 0;
}

function requestStageSwitch(targetMode) {
  if (!VALID_MODES.includes(targetMode) || targetMode === currentAppMode) {
    return;
  }

  if (hasUnsavedTrainingProgress()) {
    const dialog = document.getElementById('switch-confirm-dialog');
    if (dialog && typeof dialog.showModal === 'function') {
      const state = getState();
      const count = (state.yesCount || 0) + (state.noCount || 0);
      const targetName = MODE_LABELS[targetMode] || 'chặng mới';
      pendingSwitchMode = targetMode;
      $('#switch-confirm-desc').text(
        `Bạn đã gán nhãn ${count} hình cho AI ở chặng này. Nếu chuyển sang ${targetName} ngay bây giờ, dữ liệu vừa dạy sẽ chưa được lưu lại.`
      );
      if (!dialog.open) {
        dialog.showModal();
      }
      return;
    }
  }

  switchToMode(targetMode);
}

function switchToMode(mode) {
  if (!VALID_MODES.includes(mode)) {
    return;
  }
  stopTypingSounds();
  if (soundsInstance) {
    soundsInstance.stopAllAudio();
  }
  closeDialogSafely(document.getElementById('completion-dialog'));
  closeDialogSafely(document.getElementById('switch-confirm-dialog'));
  currentAppMode = mode;
  updateStageNavigationUI();
  initDemoPage();
}

function initDemoPage() {
  soundsInstance = new Sounds();
  soundsInstance.isMuted = isMuted;

  initAll({
    appMode: currentAppMode,
    guides: currentGuides,
    textToSpeechLocale,
    onContinue,
    canvas,
    backgroundCanvas,
    playSound: soundsInstance.play.bind(soundsInstance),
    registerSound: soundsInstance.register.bind(soundsInstance)
  });
}

function onContinue() {
  markModeCompleted(currentAppMode);
  const idx = MAIN_SEQUENCE.indexOf(currentAppMode);
  if (idx >= 0 && idx < MAIN_SEQUENCE.length - 1) {
    switchToMode(MAIN_SEQUENCE[idx + 1]);
  } else {
    openCompletionDialog();
  }
}

function setupDialogLightDismissFallback() {
  const hasNativeClosedBy =
    typeof window.HTMLDialogElement !== 'undefined' &&
    'closedBy' in window.HTMLDialogElement.prototype;
  if (hasNativeClosedBy) {
    return;
  }

  const isOutside = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  document.querySelectorAll('dialog[closedby="any"]').forEach(dialog => {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', event => {
      pressedOutside = isOutside(event, dialog);
    });
    dialog.addEventListener('pointerup', event => {
      if (pressedOutside && isOutside(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  });
}

$(document).ready(() => {
  canvas = document.getElementById('activity-canvas');
  backgroundCanvas = document.getElementById('background-canvas');

  $('.stage-btn').on('click', function() {
    const targetMode = $(this).attr('data-mode');
    requestStageSwitch(targetMode);
  });

  $('#sound-toggle').on('click', () => {
    isMuted = !isMuted;
    if (soundsInstance) {
      soundsInstance.isMuted = isMuted;
      if (isMuted) {
        soundsInstance.stopAllAudio();
      }
    }
    updateSoundToggleUI();
  });

  const completionDialog = document.getElementById('completion-dialog');
  if (completionDialog) {
    completionDialog.addEventListener('close', () => {
      const action = completionDialog.returnValue;
      completionDialog.returnValue = '';
      if (action === 'replay') {
        switchToMode('fishvtrash');
      } else if (action === 'extra') {
        switchToMode('long');
      }
    });
  }

  const switchConfirmDialog = document.getElementById('switch-confirm-dialog');
  if (switchConfirmDialog) {
    switchConfirmDialog.addEventListener('close', () => {
      const action = switchConfirmDialog.returnValue;
      switchConfirmDialog.returnValue = '';
      const target = pendingSwitchMode;
      pendingSwitchMode = null;
      if (action === 'switch' && target) {
        switchToMode(target);
      }
    });
  }

  setupDialogLightDismissFallback();
  updateStageNavigationUI();
  updateSoundToggleUI();
  initDemoPage();
});
