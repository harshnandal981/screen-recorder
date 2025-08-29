# 🎥 Screen Recorder

A simple and intuitive screen recording tool built with React.js and the MediaRecorder API. Record your screen, pause/resume recording, and save videos locally with browser permission handling.

## 🌟 Features

- ▶️ **Start Recording** - Begin screen capture with browser permissions
- ⏸️ **Pause/Resume** - Control recording flow as needed
- ⏹️ **Stop Recording** - End recording session
- 💾 **Save Video** - Download recorded video as WebM file
- ⏱️ **Recording Timer** - Track recording duration
- 🎵 **Audio Capture** - Include system audio when available
- 📱 **Responsive Design** - Works on desktop and mobile
- 🌙 **Dark Mode Support** - Adapts to system preference
- ♿ **Accessibility** - Keyboard navigation and screen reader support

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Modern browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/screen-recorder.git
   cd screen-recorder
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🛠️ Available Scripts

### `npm start`
Runs the app in development mode.
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `npm run build`
Builds the app for production to the `build` folder.
Optimizes the build for the best performance.

### `npm test`
Launches the test runner in interactive watch mode.

### `npm run eject`
**Note: This is a one-way operation!**
Removes the single build dependency and copies configuration files.

## 🎯 How to Use

1. **Grant Permissions**: Click "Start Recording" and allow screen sharing when prompted
2. **Select Content**: Choose the screen, window, or browser tab you want to record
3. **Control Recording**: Use pause/resume buttons as needed during recording
4. **Stop and Save**: Click "Stop" when finished, then "Save Recording" to download
5. **File Format**: Videos are saved as WebM files with VP9 codec

## 🏗️ Technical Implementation

### Core Technologies

- **React.js** - Frontend framework with TypeScript
- **MediaRecorder API** - Native browser API for media recording
- **getDisplayMedia API** - Screen capture functionality
- **CSS3** - Modern styling with gradients and animations

### Key Components

- `ScreenRecorder.tsx` - Main component with recording logic
- `ScreenRecorder.css` - Component styling
- Error handling for permissions and browser compatibility
- Timer functionality for recording duration
- Responsive design for all devices

### Browser Support

| Browser | Version | Support |
|---------|---------|----------|
| Chrome  | 72+     | ✅ Full  |
| Firefox | 65+     | ✅ Full  |
| Safari  | 13+     | ✅ Full  |
| Edge    | 79+     | ✅ Full  |

## 📋 API Reference

### MediaRecorder API Usage

The application uses the following Web APIs:

```javascript
// Request screen capture
navigator.mediaDevices.getDisplayMedia({
  video: {
    mediaSource: 'screen',
    width: { ideal: 1920 },
    height: { ideal: 1080 }
  },
  audio: true
});

// Create MediaRecorder instance
const mediaRecorder = new MediaRecorder(stream, {
  mimeType: 'video/webm;codecs=vp9'
});
```

## 🔧 Configuration

### Video Settings
- **Resolution**: Up to 1920x1080 (HD)
- **Codec**: VP9 for optimal compression
- **Format**: WebM container
- **Audio**: System audio included when available

### Customization

You can modify recording settings in `ScreenRecorder.tsx`:

```typescript
const stream = await navigator.mediaDevices.getDisplayMedia({
  video: {
    mediaSource: 'screen',
    width: { ideal: 1920 }, // Change resolution
    height: { ideal: 1080 },
    frameRate: { ideal: 30 } // Add frame rate
  },
  audio: true // Toggle audio recording
});
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Netlify

1. Build the project: `npm run build`
2. Drag the `build` folder to [Netlify Drop](https://app.netlify.com/drop)
3. Or connect your GitHub repository for automatic deployments

### Deploy to Vercel

```bash
npm i -g vercel
vercel --prod
```

## 🐛 Troubleshooting

### Common Issues

**Permission Denied Error**
- Ensure you're using HTTPS (required for screen capture)
- Check browser permissions for the site
- Try refreshing the page and granting permission again

**Recording Not Working**
- Verify browser supports MediaRecorder API
- Check if running on localhost or HTTPS
- Ensure no other applications are using screen capture

**Audio Not Recording**
- System audio capture depends on OS and browser
- Some browsers require explicit audio permission
- Consider using browser tab audio sharing

## 📱 Mobile Support

While the UI is responsive, screen recording on mobile devices has limitations:
- iOS Safari: Limited support for screen recording
- Android Chrome: Supports tab recording
- Best experience on desktop browsers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [MediaRecorder API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder)
- [Create React App](https://create-react-app.dev/)
- React.js community for excellent documentation

## 📞 Support

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Open an issue on GitHub
3. Review browser console for error messages

---

**Built with ❤️ using React.js and the MediaRecorder API**
