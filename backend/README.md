# 🏥 Skin Disease Classifier - Web Application

AI-powered web application for classifying skin diseases using deep learning (EfficientNet-B0).

## ✨ NEW: Full Cross-Platform Support! 📱💻

**Now works seamlessly on ALL devices:**
- ✅ **Desktop** (Windows, macOS, Linux)
- ✅ **Mobile** (iOS, Android)
- ✅ **Tablets** (All platforms)
- ✅ **All Modern Browsers** (Chrome, Firefox, Safari, Edge)

👉 **[See Full Compatibility Guide](CROSS_PLATFORM_GUIDE.md)**

## 🎯 Features

- **4 Condition Detection**: Normal Skin, Psoriasis, Ringworm, Acne
- **Real-time Analysis**: Upload and get instant predictions
- **Confidence Scores**: View probability distribution for all classes
- **Medical Tips**: Get personalized recommendations based on diagnosis
- **📱 Fully Responsive**: Perfect on mobile, tablet, and desktop
- **🎨 Modern UI**: Beautiful, touch-friendly interface
- **📸 Direct Camera Capture**: Take photos directly from your device camera
  - Switch between front/back cameras
  - Flash/torch support (where available)
  - Live camera preview with focus guide
  - One-tap photo capture
- **📁 File Upload**: Drag & drop or browse to upload existing images
- **⚡ Fast & Optimized**: Works smoothly on all devices


## 🚀 Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Run the Application

```bash
python app.py
```

### 3. Open in Browser

**Desktop:** Navigate to `http://localhost:5000`

**Mobile (same WiFi network):**
1. Find your computer's IP address:
   - Windows: `ipconfig`
   - macOS/Linux: `ifconfig` or `ip addr`
2. On your mobile device, navigate to: `http:// 192.168.1.1:5000`
   - Example: `http://192.168.1.100:5000`

## 📁 Project Structure

```
final/
├── app.py                      # Flask backend
├── skin_disease_model.pth      # Trained model weights
├── requirements.txt            # Python dependencies
├── templates/
│   └── index.html             # Frontend HTML
├── static/
│   ├── style.css              # Styling
│   └── script.js              # Frontend logic
└── README.md                  # Documentation
```

## 🔧 Model Details

- **Architecture**: EfficientNet-B0
- **Input Size**: 224x224 RGB images
- **Output**: 4 classes with probability scores
- **Parameters**: 10.7M
- **Model Size**: 41.36 MB

## 📊 Classes

| Class | Description |
|-------|-------------|
| 0 | NORMAL_SKIN - Healthy skin |
| 1 | PSORIASIS - Chronic autoimmune condition |
| 2 | Ringworm - Fungal infection |
| 3 | acne - Common inflammatory condition |

## 💡 Usage Tips

### For Best Results:
1. ✅ Use clear, well-lit photos
2. ✅ Focus on the affected skin area
3. ✅ Avoid flash or harsh shadows
4. ✅ Capture close-up views
5. ✅ Use natural lighting

### Image Requirements:
- **Format**: JPG, PNG, JPEG
- **Size**: Maximum 10MB
- **Resolution**: 224x224 pixels or larger recommended
- **Quality**: High resolution preferred

### 📱 Mobile Users:
- **Camera Capture**: Click "Take Photo" to use your camera directly
  - Grant camera permissions when prompted
  - Switch between front/back cameras using the 🔄 button
  - Enable flash/torch with the ⚡ button (if supported)
  - Position the affected area within the focus frame
  - Tap the capture button to take the photo
- **File Upload**: Click "Upload Image" to select from gallery
- Hold device steady when taking photos
- Ensure good lighting for best results

### 🖥️ Desktop Users:
- **Camera Capture**: Click "Take Photo" to use your webcam
  - Grant camera permissions when prompted
  - Position the affected area within the focus frame
- **File Upload**: Drag and drop images directly or click "Upload Image"
- Use high-quality images for better accuracy

## ⚕️ Medical Disclaimer

**IMPORTANT**: This tool is for educational and informational purposes only. It is NOT a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare provider with any questions regarding a medical condition.

## 🛠️ Technical Stack

- **Backend**: Flask (Python)
- **Deep Learning**: PyTorch
- **Model**: EfficientNet-B0
- **Frontend**: HTML5, CSS3, JavaScript
- **Image Processing**: PIL, torchvision

## 📝 API Endpoints

### `GET /`
Returns the main web interface

### `POST /predict`
Accepts image upload and returns prediction
- **Input**: Image file (multipart/form-data)
- **Output**: JSON with prediction, confidence, probabilities, and tips

### `GET /info`
Returns model information

## 🔒 Security Notes

- Input validation for image uploads
- File type checking
- Error handling for malformed requests
- CORS disabled by default (enable if needed)

## 📈 Performance

- Average inference time: < 1 second
- Supports batch processing
- CPU-optimized (GPU optional)

## 🐛 Troubleshooting

### Model Loading Error
- Ensure `skin_disease_model.pth` is in the project root
- Check file integrity (41.36 MB)

### Port Already in Use
```bash
# Change port in app.py:
app.run(debug=True, host='0.0.0.0', port=5001)
```

### Import Errors
```bash
pip install --upgrade -r requirements.txt
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is for educational purposes only.

## 👨‍💻 Developer

Created with ❤️ using AI-assisted development

---

**Version**: 2.0.0 - **Full Cross-Platform Support**  
**Last Updated**: December 2025
