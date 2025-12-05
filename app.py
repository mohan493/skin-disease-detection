from flask import Flask, render_template, request, jsonify
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import io
import base64

app = Flask(__name__)

# Load the model - Direct approach
print("Loading model...")
checkpoint = torch.load('skin_disease_model.pth', map_location=torch.device('cpu'))

# Check the classifier input features from checkpoint
if 'classifier.1.weight' in checkpoint:
    in_features_from_checkpoint = checkpoint['classifier.1.weight'].shape[1]
    print(f"Detected {in_features_from_checkpoint} input features in checkpoint")
else:
    in_features_from_checkpoint = 1536  # Default

# Try to find matching EfficientNet variant
model = None
for variant_name, variant_func in [
    ('EfficientNet-B3', models.efficientnet_b3),
    ('EfficientNet-B2', models.efficientnet_b2),
    ('EfficientNet-B4', models.efficientnet_b4),
    ('EfficientNet-B1', models.efficientnet_b1),
    ('EfficientNet-B0', models.efficientnet_b0),
]:
    try:
        test_model = variant_func(weights=None)
        model_in_features = test_model.classifier[1].in_features
        print(f"Trying {variant_name}: {model_in_features} features", end=" ")
        
        if model_in_features == in_features_from_checkpoint:
            print("✓ MATCH!")
            model = test_model
            break
        else:
            print(f"✗ (expected {in_features_from_checkpoint})")
    except:
        pass

if model is None:
    print(f"Warning: No exact match found. Using B3 (closest)")
    model = models.efficientnet_b3(weights=None)

# Modify classifier for 4 classes
in_features = model.classifier[1].in_features
model.classifier = nn.Sequential(
    nn.Dropout(p=0.2, inplace=True),
    nn.Linear(in_features, 4)
)

# Load state dict
if isinstance(checkpoint, dict):
    if 'model_state_dict' in checkpoint:
        model.load_state_dict(checkpoint['model_state_dict'])
    elif 'state_dict' in checkpoint:
        model.load_state_dict(checkpoint['state_dict'])
    else:
        # Direct state_dict - load it
        model.load_state_dict(checkpoint)
else:
    # If it's a full model
    model = checkpoint

model.eval()
print("Model loaded successfully!")
print(f"Model has {sum(p.numel() for p in model.parameters()):,} parameters")

# Class labels
CLASS_LABELS = ['NORMAL_SKIN', 'PSORIASIS', 'Ringworm', 'acne']

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Get image from request
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No image selected'}), 400
        
        # Read and preprocess image
        img_bytes = file.read()
        img = Image.open(io.BytesIO(img_bytes)).convert('RGB')
        
        # Transform image
        img_tensor = transform(img).unsqueeze(0)
        
        # Make prediction
        with torch.no_grad():
            outputs = model(img_tensor)
            probabilities = torch.nn.functional.softmax(outputs, dim=1)
            confidence, predicted = torch.max(probabilities, 1)
        
        # Prepare results
        predicted_class = predicted.item()
        confidence_score = confidence.item() * 100
        
        # Get all class probabilities
        all_probabilities = []
        for i, label in enumerate(CLASS_LABELS):
            all_probabilities.append({
                'label': label,
                'probability': float(probabilities[0][i].item() * 100)
            })
        
        # Sort by probability
        all_probabilities.sort(key=lambda x: x['probability'], reverse=True)
        
        # Get tips based on prediction
        tips = get_tips(CLASS_LABELS[predicted_class])
        
        return jsonify({
            'success': True,
            'prediction': CLASS_LABELS[predicted_class],
            'confidence': float(confidence_score),
            'all_probabilities': all_probabilities,
            'tips': tips
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def get_tips(condition):
    """Return helpful tips based on the diagnosed condition"""
    tips_dict = {
        'NORMAL_SKIN': [
            '✓ Your skin appears healthy!',
            '✓ Maintain good hygiene and moisturize regularly',
            '✓ Use sunscreen to protect from UV damage',
            '✓ Stay hydrated and eat a balanced diet',
            '✓ Continue your current skincare routine'
        ],
        'PSORIASIS': [
            '⚠ Psoriasis detected - consult a dermatologist',
            '• Keep skin moisturized to reduce scaling',
            '• Avoid triggers like stress, smoking, and alcohol',
            '• Use prescribed topical treatments regularly',
            '• Consider phototherapy if recommended',
            '• Maintain a healthy diet rich in omega-3'
        ],
        'Ringworm': [
            '⚠ Ringworm infection detected - seek medical treatment',
            '• Use antifungal creams as prescribed',
            '• Keep the affected area clean and dry',
            '• Avoid sharing personal items (towels, clothes)',
            '• Wash hands frequently',
            '• Complete the full treatment course'
        ],
        'acne': [
            '⚠ Acne detected - follow proper skincare routine',
            '• Cleanse face twice daily with gentle cleanser',
            '• Use non-comedogenic moisturizers',
            '• Avoid touching or picking at acne',
            '• Consider salicylic acid or benzoyl peroxide products',
            '• Consult dermatologist for severe cases',
            '• Maintain a healthy diet and reduce stress'
        ]
    }
    return tips_dict.get(condition, ['Consult a healthcare professional'])

@app.route('/info')
def info():
    return jsonify({
        'model': 'EfficientNet-B0',
        'classes': CLASS_LABELS,
        'input_size': '224x224',
        'accuracy_note': 'This is an AI prediction tool. Always consult a medical professional for proper diagnosis.'
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
