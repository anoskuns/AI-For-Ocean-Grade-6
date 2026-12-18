const {CleanWebpackPlugin} = require('clean-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const webpack = require('webpack');
const path = require('path');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    entry: {
      oceans: './src/oceans/index.jsx'
    },
    devtool: isProduction ? false : 'eval-cheap-module-source-map',
    resolve: {
      extensions: ['.js', '.jsx'],
      alias: {
        '@ml': path.resolve(__dirname, 'src'),
        '@public': path.resolve(__dirname, 'public')
      }
    },
    output: {
      filename: '[name].js',
      path: path.resolve(__dirname, 'dist'),
      library: {
        type: 'umd'
      }
    },
    module: {
      rules: [
        {
          test: /\.js$/,
          loader: 'babel-loader'
        },
        {test: /\.css$/, use: ['style-loader', 'css-loader']},
        {
          test: /\.jsx$/,
          enforce: 'pre',
          exclude: /(node_modules)/,
          use: [
            {
              loader: 'babel-loader',
              options: {
                presets: ['@babel/preset-react', '@babel/preset-env'],
                plugins: ['@babel/plugin-transform-class-properties']
              }
            }
          ]
        },
        {
          test: /\.(png|gif|svg)$/,
          type: 'asset/inline'
        },
        {
          type: 'asset/resource',
          test: /src[\\/]oceans[\\/]model\.json$/,
          generator: {
            filename: 'assets/models/[name][ext]?[contenthash]'
          }
        },
        {
          test: /\.(mp3|ogg|wav)$/,
          type: 'asset/resource',
          generator: {
            filename: 'assets/sounds/[name][ext]?[contenthash]'
          }
        }
      ]
    },
    performance: {
      assetFilter: function(assetFilename) {
        return /^assets\//.test(assetFilename);
      },
      maxAssetSize: 300000,
      maxEntrypointSize: 10500000
    },
    plugins: [
      new webpack.ProvidePlugin({
        process: 'process/browser'
      }),
      new CleanWebpackPlugin(),
      new CopyPlugin({
        patterns: [
          {
            from: 'src/oceans/*.bin',
            to: 'assets/models/[name][ext]'
          },
          {
            from: 'public/index.html',
            to: 'index.html'
          }
        ]
      })
    ]
  };
};
