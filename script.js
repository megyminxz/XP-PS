// Global state
let originalImage = null;
let currentImage = null;
let canvas = null;
let ctx = null;
let windowTheme = 'blue';
let zIndexCounter = 1;

// Image transformation state
let imageScale = 1;
let imageX = 0;
let imageY = 0;
let isDraggingImage = false;
let isResizingImage = false;
let dragStartX = 0;
let dragStartY = 0;

// Settings
let settings = {
    pixelSize: 4,
    ditherStyle: 'none',
    colorDepth: 16,
    brightness: 0,
    contrast: 0,
    saturation: 0,
    filterStyle: 'none',
    noise: 0,
    blur: 0,
    sharpen: 0,
    scanlines: 0,
    vignette: 0,
    colorShift: 0,
    edgeDetect: false,
    emboss: false,
    invert: false,
    posterize: false,
    halftone: false,
    ascii: false
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('mainCanvas');
    ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    const fileInput = document.getElementById('fileInput');
    const dropZone = document.getElementById('dropZone');
    const mainWindow = document.getElementById('mainWindow');
    const titleBar = mainWindow.querySelector('.title-bar');

    // File upload
    fileInput.addEventListener('change', handleFileSelect);

    // Drag & Drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('active');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('active');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('active');
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    // Make window draggable
    makeDraggable(mainWindow, titleBar);

    // Make editor draggable
    const editorPanel = document.getElementById('editorPanel');
    const editorTitleBar = editorPanel.querySelector('.title-bar');
    makeDraggable(editorPanel, editorTitleBar);

    // Window focus management
    setupWindowFocus();

    // Image manipulation
    setupImageManipulation();

    // Setup controls
    setupControls();
});

// Setup all editor controls
function setupControls() {
    // Window theme
    const windowThemeSelect = document.getElementById('windowTheme');
    const customColorGroup = document.getElementById('customColorGroup');
    const customColorInput = document.getElementById('customColor');

    windowThemeSelect.addEventListener('change', (e) => {
        windowTheme = e.target.value;
        if (windowTheme === 'custom') {
            customColorGroup.style.display = 'flex';
        } else {
            customColorGroup.style.display = 'none';
        }
        applyWindowTheme();
    });

    customColorInput.addEventListener('input', (e) => {
        if (windowTheme === 'custom') {
            applyWindowTheme(e.target.value);
        }
    });

    // Pixel size
    const pixelSlider = document.getElementById('pixelSlider');
    const pixelValue = document.getElementById('pixelValue');
    pixelSlider.addEventListener('input', (e) => {
        settings.pixelSize = parseInt(e.target.value);
        pixelValue.textContent = settings.pixelSize;
        applyEffects();
    });

    // Dithering
    document.getElementById('ditherStyle').addEventListener('change', (e) => {
        settings.ditherStyle = e.target.value;
        applyEffects();
    });

    // Color depth
    const colorDepth = document.getElementById('colorDepth');
    const colorValue = document.getElementById('colorValue');
    colorDepth.addEventListener('input', (e) => {
        settings.colorDepth = parseInt(e.target.value);
        colorValue.textContent = settings.colorDepth;
        applyEffects();
    });

    // Brightness
    const brightness = document.getElementById('brightness');
    const brightnessValue = document.getElementById('brightnessValue');
    brightness.addEventListener('input', (e) => {
        settings.brightness = parseInt(e.target.value);
        brightnessValue.textContent = settings.brightness;
        applyEffects();
    });

    // Contrast
    const contrast = document.getElementById('contrast');
    const contrastValue = document.getElementById('contrastValue');
    contrast.addEventListener('input', (e) => {
        settings.contrast = parseInt(e.target.value);
        contrastValue.textContent = settings.contrast;
        applyEffects();
    });

    // Saturation
    const saturation = document.getElementById('saturation');
    const saturationValue = document.getElementById('saturationValue');
    saturation.addEventListener('input', (e) => {
        settings.saturation = parseInt(e.target.value);
        saturationValue.textContent = settings.saturation;
        applyEffects();
    });

    // Filter
    document.getElementById('filterStyle').addEventListener('change', (e) => {
        settings.filterStyle = e.target.value;
        applyEffects();
    });

    // Noise
    const noise = document.getElementById('noise');
    const noiseValue = document.getElementById('noiseValue');
    noise.addEventListener('input', (e) => {
        settings.noise = parseInt(e.target.value);
        noiseValue.textContent = settings.noise;
        applyEffects();
    });

    // Blur
    const blur = document.getElementById('blur');
    const blurValue = document.getElementById('blurValue');
    blur.addEventListener('input', (e) => {
        settings.blur = parseInt(e.target.value);
        blurValue.textContent = settings.blur;
        applyEffects();
    });

    // Sharpen
    const sharpen = document.getElementById('sharpen');
    const sharpenValue = document.getElementById('sharpenValue');
    sharpen.addEventListener('input', (e) => {
        settings.sharpen = parseInt(e.target.value);
        sharpenValue.textContent = settings.sharpen;
        applyEffects();
    });

    // Scanlines
    const scanlines = document.getElementById('scanlines');
    const scanlinesValue = document.getElementById('scanlinesValue');
    scanlines.addEventListener('input', (e) => {
        settings.scanlines = parseInt(e.target.value);
        scanlinesValue.textContent = settings.scanlines;
        applyEffects();
    });

    // Vignette
    const vignette = document.getElementById('vignette');
    const vignetteValue = document.getElementById('vignetteValue');
    vignette.addEventListener('input', (e) => {
        settings.vignette = parseInt(e.target.value);
        vignetteValue.textContent = settings.vignette;
        applyEffects();
    });

    // Color Shift
    const colorShift = document.getElementById('colorShift');
    const colorShiftValue = document.getElementById('colorShiftValue');
    colorShift.addEventListener('input', (e) => {
        settings.colorShift = parseInt(e.target.value);
        colorShiftValue.textContent = settings.colorShift;
        applyEffects();
    });

    // Advanced effects checkboxes
    document.getElementById('edgeDetect').addEventListener('change', (e) => {
        settings.edgeDetect = e.target.checked;
        applyEffects();
    });

    document.getElementById('emboss').addEventListener('change', (e) => {
        settings.emboss = e.target.checked;
        applyEffects();
    });

    document.getElementById('invert').addEventListener('change', (e) => {
        settings.invert = e.target.checked;
        applyEffects();
    });

    document.getElementById('posterize').addEventListener('change', (e) => {
        settings.posterize = e.target.checked;
        applyEffects();
    });

    document.getElementById('halftone').addEventListener('change', (e) => {
        settings.halftone = e.target.checked;
        applyEffects();
    });

    document.getElementById('ascii').addEventListener('change', (e) => {
        settings.ascii = e.target.checked;
        applyEffects();
    });
}

// Handle file selection
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        handleFile(file);
    }
}

// Handle file loading
function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            loadImage();
            document.getElementById('dropZone').style.display = 'none';
            document.getElementById('editorPanel').style.display = 'flex';
            updateStatus(`Loaded: ${file.name}`);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Load and display image
function loadImage() {
    if (!originalImage) return;

    // Set canvas size
    const maxWidth = 1200;
    const maxHeight = 800;
    let width = originalImage.width;
    let height = originalImage.height;

    // Maintain aspect ratio
    if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
    }

    canvas.width = width;
    canvas.height = height;

    // Resize main window to fit image
    const mainWindow = document.getElementById('mainWindow');
    const windowBody = mainWindow.querySelector('.window-body');
    
    // Calculate window size (canvas + padding + borders + title bar + menu bar)
    const newWindowWidth = width + 20; // 10px padding on each side
    const newWindowHeight = height + 90; // title bar (24) + menu bar (22) + padding (10+10) + status bar (24)
    
    mainWindow.style.width = newWindowWidth + 'px';
    mainWindow.style.height = newWindowHeight + 'px';
    windowBody.style.height = (height + 20) + 'px';

    // Reset transformation
    imageScale = 1;
    imageX = 0;
    imageY = 0;

    // Draw original image
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(originalImage, 0, 0, width, height);

    // Get image data
    currentImage = ctx.getImageData(0, 0, width, height);

    // Apply effects
    applyEffects();

    // Update size display
    document.getElementById('imageSize').textContent = `${Math.round(width)} x ${Math.round(height)}`;
}

// Setup image manipulation (drag and scale)
function setupImageManipulation() {
    canvas.addEventListener('mousedown', (e) => {
        if (e.shiftKey) {
            // Shift + drag = resize
            isResizingImage = true;
            canvas.classList.add('resizable');
        } else {
            // Normal drag = move
            isDraggingImage = true;
        }
        dragStartX = e.clientX;
        dragStartY = e.clientY;
    });

    document.addEventListener('mousemove', (e) => {
        if (isDraggingImage) {
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;
            imageX += dx;
            imageY += dy;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            redrawCanvas();
        } else if (isResizingImage) {
            const dy = e.clientY - dragStartY;
            imageScale += dy * 0.005;
            imageScale = Math.max(0.1, Math.min(5, imageScale));
            dragStartY = e.clientY;
            redrawCanvas();
        }
    });

    document.addEventListener('mouseup', () => {
        isDraggingImage = false;
        isResizingImage = false;
        canvas.classList.remove('resizable');
    });

    // Mouse wheel for scaling
    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        imageScale += delta;
        imageScale = Math.max(0.1, Math.min(5, imageScale));
        redrawCanvas();
    });
}

// Redraw canvas with transformations
function redrawCanvas() {
    if (!canvas.width || !canvas.height) return;
    
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    
    // Draw current processed image to temp canvas
    const currentImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    tempCtx.putImageData(currentImageData, 0, 0);
    
    // Clear main canvas
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Apply transformations
    ctx.save();
    ctx.translate(canvas.width / 2 + imageX, canvas.height / 2 + imageY);
    ctx.scale(imageScale, imageScale);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
    ctx.drawImage(tempCanvas, 0, 0);
    ctx.restore();
}

// Apply all effects
function applyEffects() {
    if (!originalImage || !currentImage) return;

    // Start with original image
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
    let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    // Apply filters in order
    imageData = applyColorAdjustments(imageData);
    imageData = applyFilter(imageData);
    imageData = applyAdvancedEffects(imageData);
    imageData = applyColorReduction(imageData);
    imageData = applyDithering(imageData);
    imageData = applyPixelation(imageData);
    imageData = applyBlur(imageData);
    imageData = applySharpen(imageData);
    imageData = applyNoise(imageData);
    imageData = applyScanlines(imageData);
    imageData = applyVignette(imageData);
    imageData = applyColorShift(imageData);

    // Put back to canvas
    ctx.putImageData(imageData, 0, 0);
}

// Color adjustments
function applyColorAdjustments(imageData) {
    const data = imageData.data;
    const brightness = settings.brightness;
    const contrast = settings.contrast;
    const saturation = settings.saturation;

    for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        // Brightness
        r += brightness;
        g += brightness;
        b += brightness;

        // Contrast
        const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
        r = factor * (r - 128) + 128;
        g = factor * (g - 128) + 128;
        b = factor * (b - 128) + 128;

        // Saturation
        const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
        const sat = 1 + saturation / 100;
        r = gray + sat * (r - gray);
        g = gray + sat * (g - gray);
        b = gray + sat * (b - gray);

        data[i] = clamp(r);
        data[i + 1] = clamp(g);
        data[i + 2] = clamp(b);
    }

    return imageData;
}

// Apply filter effects
function applyFilter(imageData) {
    const data = imageData.data;
    const filter = settings.filterStyle;

    for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        switch (filter) {
            case 'grayscale':
                const gray = 0.299 * r + 0.587 * g + 0.114 * b;
                r = g = b = gray;
                break;

            case 'sepia':
                const tr = 0.393 * r + 0.769 * g + 0.189 * b;
                const tg = 0.349 * r + 0.686 * g + 0.168 * b;
                const tb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = tr;
                g = tg;
                b = tb;
                break;

            case 'gameboy':
                const gbGray = 0.299 * r + 0.587 * g + 0.114 * b;
                if (gbGray > 192) {
                    r = 155; g = 188; b = 15;
                } else if (gbGray > 128) {
                    r = 139; g = 172; b = 15;
                } else if (gbGray > 64) {
                    r = 48; g = 98; b = 48;
                } else {
                    r = 15; g = 56; b = 15;
                }
                break;

            case 'crt':
            case 'vhs':
                r += Math.random() * 10 - 5;
                g += Math.random() * 8 - 4;
                b += Math.random() * 12 - 6;
                break;

            case 'commodore64':
                // C64 palette approximation
                const c64Gray = 0.299 * r + 0.587 * g + 0.114 * b;
                if (c64Gray > 192) {
                    r = 255; g = 255; b = 255;
                } else if (c64Gray > 160) {
                    r = 136; g = 136; b = 136;
                } else if (c64Gray > 128) {
                    r = 68; g = 68; b = 68;
                } else if (c64Gray > 96) {
                    r = 104; g = 55; b = 43;
                } else if (c64Gray > 64) {
                    r = 62; g = 49; b = 162;
                } else if (c64Gray > 32) {
                    r = 88; g = 141; b = 67;
                } else {
                    r = 0; g = 0; b = 0;
                }
                break;

            case 'nes':
                // NES palette approximation
                const nesGray = 0.299 * r + 0.587 * g + 0.114 * b;
                if (nesGray > 224) {
                    r = 252; g = 252; b = 252;
                } else if (nesGray > 192) {
                    r = 188; g = 188; b = 188;
                } else if (nesGray > 160) {
                    r = 124; g = 124; b = 124;
                } else if (nesGray > 128) {
                    r = 0; g = 88; b = 248;
                } else if (nesGray > 96) {
                    r = 228; g = 0; b = 88;
                } else if (nesGray > 64) {
                    r = 0; g = 168; b = 0;
                } else if (nesGray > 32) {
                    r = 136; g = 20; b = 0;
                } else {
                    r = 0; g = 0; b = 0;
                }
                break;

            case 'amber':
                const amberGray = 0.299 * r + 0.587 * g + 0.114 * b;
                r = amberGray;
                g = amberGray * 0.7;
                b = 0;
                break;

            case 'green':
                const greenGray = 0.299 * r + 0.587 * g + 0.114 * b;
                r = 0;
                g = greenGray;
                b = greenGray * 0.3;
                break;

            case 'blueprint':
                r = 255 - r;
                g = 255 - g;
                b = 255 - b;
                const bpGray = 0.299 * r + 0.587 * g + 0.114 * b;
                r = bpGray * 0.2;
                g = bpGray * 0.4;
                b = bpGray;
                break;

            case 'polaroid':
                r = r * 1.1 + 20;
                g = g * 1.05 + 15;
                b = b * 0.95 + 10;
                break;

            case 'thermal':
                const thermGray = 0.299 * r + 0.587 * g + 0.114 * b;
                if (thermGray > 200) {
                    r = 255; g = 255; b = 255;
                } else if (thermGray > 150) {
                    r = 255; g = 255; b = 0;
                } else if (thermGray > 100) {
                    r = 255; g = 128; b = 0;
                } else if (thermGray > 50) {
                    r = 255; g = 0; b = 0;
                } else {
                    r = 128; g = 0; b = 128;
                }
                break;

            case 'xray':
                const xrayGray = 0.299 * r + 0.587 * g + 0.114 * b;
                r = 255 - xrayGray;
                g = 255 - xrayGray;
                b = 255 - xrayGray;
                break;
        }

        data[i] = clamp(r);
        data[i + 1] = clamp(g);
        data[i + 2] = clamp(b);
    }

    return imageData;
}

// Apply advanced effects
function applyAdvancedEffects(imageData) {
    if (settings.edgeDetect) {
        imageData = edgeDetect(imageData);
    }
    if (settings.emboss) {
        imageData = emboss(imageData);
    }
    if (settings.invert) {
        imageData = invertColors(imageData);
    }
    if (settings.posterize) {
        imageData = posterize(imageData);
    }
    if (settings.halftone) {
        imageData = halftone(imageData);
    }
    if (settings.ascii) {
        imageData = asciiArt(imageData);
    }
    return imageData;
}

// Edge detection
function edgeDetect(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const kernel = [
        -1, -1, -1,
        -1,  8, -1,
        -1, -1, -1
    ];
    return applyKernel(imageData, kernel, 1);
}

// Emboss effect
function emboss(imageData) {
    const kernel = [
        -2, -1, 0,
        -1,  1, 1,
         0,  1, 2
    ];
    return applyKernel(imageData, kernel, 1);
}

// Apply convolution kernel
function applyKernel(imageData, kernel, divisor = 1) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const output = new Uint8ClampedArray(data);

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            for (let c = 0; c < 3; c++) {
                let sum = 0;
                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const px = x + kx;
                        const py = y + ky;
                        const idx = (py * width + px) * 4 + c;
                        const kidx = (ky + 1) * 3 + (kx + 1);
                        sum += data[idx] * kernel[kidx];
                    }
                }
                const idx = (y * width + x) * 4 + c;
                output[idx] = clamp(sum / divisor);
            }
        }
    }

    for (let i = 0; i < data.length; i++) {
        data[i] = output[i];
    }

    return imageData;
}

// Invert colors
function invertColors(imageData) {
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
        data[i] = 255 - data[i];
        data[i + 1] = 255 - data[i + 1];
        data[i + 2] = 255 - data[i + 2];
    }
    return imageData;
}

// Posterize effect
function posterize(imageData) {
    const data = imageData.data;
    const levels = 4;
    const step = 255 / levels;

    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.floor(data[i] / step) * step;
        data[i + 1] = Math.floor(data[i + 1] / step) * step;
        data[i + 2] = Math.floor(data[i + 2] / step) * step;
    }
    return imageData;
}

// Halftone effect
function halftone(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const dotSize = 4;

    for (let y = 0; y < imageData.height; y += dotSize) {
        for (let x = 0; x < width; x += dotSize) {
            let avgGray = 0;
            let count = 0;

            for (let dy = 0; dy < dotSize && y + dy < imageData.height; dy++) {
                for (let dx = 0; dx < dotSize && x + dx < width; dx++) {
                    const i = ((y + dy) * width + (x + dx)) * 4;
                    avgGray += (data[i] + data[i + 1] + data[i + 2]) / 3;
                    count++;
                }
            }

            avgGray /= count;
            const radius = (avgGray / 255) * (dotSize / 2);

            for (let dy = 0; dy < dotSize && y + dy < imageData.height; dy++) {
                for (let dx = 0; dx < dotSize && x + dx < width; dx++) {
                    const dist = Math.sqrt((dx - dotSize/2) ** 2 + (dy - dotSize/2) ** 2);
                    const i = ((y + dy) * width + (x + dx)) * 4;
                    const value = dist < radius ? 0 : 255;
                    data[i] = data[i + 1] = data[i + 2] = value;
                }
            }
        }
    }
    return imageData;
}

// ASCII art effect
function asciiArt(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const charSize = 8;

    for (let y = 0; y < imageData.height; y += charSize) {
        for (let x = 0; x < width; x += charSize) {
            let avgGray = 0;
            let count = 0;

            for (let dy = 0; dy < charSize && y + dy < imageData.height; dy++) {
                for (let dx = 0; dx < charSize && x + dx < width; dx++) {
                    const i = ((y + dy) * width + (x + dx)) * 4;
                    avgGray += (data[i] + data[i + 1] + data[i + 2]) / 3;
                    count++;
                }
            }

            avgGray /= count;
            const threshold = 128;

            for (let dy = 0; dy < charSize && y + dy < imageData.height; dy++) {
                for (let dx = 0; dx < charSize && x + dx < width; dx++) {
                    const i = ((y + dy) * width + (x + dx)) * 4;
                    const value = avgGray > threshold ? 255 : 0;
                    data[i] = data[i + 1] = data[i + 2] = value;
                }
            }
        }
    }
    return imageData;
}

// Blur effect
function applyBlur(imageData) {
    if (settings.blur === 0) return imageData;

    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const radius = settings.blur;
    const output = new Uint8ClampedArray(data);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0, count = 0;

            for (let ky = -radius; ky <= radius; ky++) {
                for (let kx = -radius; kx <= radius; kx++) {
                    const px = x + kx;
                    const py = y + ky;
                    if (px >= 0 && px < width && py >= 0 && py < height) {
                        const i = (py * width + px) * 4;
                        r += data[i];
                        g += data[i + 1];
                        b += data[i + 2];
                        count++;
                    }
                }
            }

            const i = (y * width + x) * 4;
            output[i] = r / count;
            output[i + 1] = g / count;
            output[i + 2] = b / count;
        }
    }

    for (let i = 0; i < data.length; i += 4) {
        data[i] = output[i];
        data[i + 1] = output[i + 1];
        data[i + 2] = output[i + 2];
    }

    return imageData;
}

// Sharpen effect
function applySharpen(imageData) {
    if (settings.sharpen === 0) return imageData;

    const amount = settings.sharpen / 100;
    const kernel = [
        0, -amount, 0,
        -amount, 1 + 4 * amount, -amount,
        0, -amount, 0
    ];
    return applyKernel(imageData, kernel, 1);
}

// Scanlines effect
function applyScanlines(imageData) {
    if (settings.scanlines === 0) return imageData;

    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const lineSpacing = 11 - settings.scanlines;

    for (let y = 0; y < height; y++) {
        if (y % lineSpacing === 0) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                data[i] *= 0.5;
                data[i + 1] *= 0.5;
                data[i + 2] *= 0.5;
            }
        }
    }

    return imageData;
}

// Vignette effect
function applyVignette(imageData) {
    if (settings.vignette === 0) return imageData;

    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);
    const intensity = settings.vignette / 100;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const dx = x - centerX;
            const dy = y - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const vignette = 1 - (dist / maxDist) * intensity;

            const i = (y * width + x) * 4;
            data[i] *= vignette;
            data[i + 1] *= vignette;
            data[i + 2] *= vignette;
        }
    }

    return imageData;
}

// Color shift effect (chromatic aberration)
function applyColorShift(imageData) {
    if (settings.colorShift === 0) return imageData;

    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const shift = Math.floor(settings.colorShift / 20);
    const output = new Uint8ClampedArray(data);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;

            // Shift red channel
            const rx = Math.max(0, Math.min(width - 1, x - shift));
            const ri = (y * width + rx) * 4;
            output[i] = data[ri];

            // Keep green channel
            output[i + 1] = data[i + 1];

            // Shift blue channel
            const bx = Math.max(0, Math.min(width - 1, x + shift));
            const bi = (y * width + bx) * 4;
            output[i + 2] = data[bi + 2];
        }
    }

    for (let i = 0; i < data.length; i++) {
        data[i] = output[i];
    }

    return imageData;
}

// Color reduction
function applyColorReduction(imageData) {
    const data = imageData.data;
    const colors = settings.colorDepth;
    const colorStep = Math.floor(256 / colors);

    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.floor(data[i] / colorStep) * colorStep;
        data[i + 1] = Math.floor(data[i + 1] / colorStep) * colorStep;
        data[i + 2] = Math.floor(data[i + 2] / colorStep) * colorStep;
    }

    return imageData;
}

// Dithering effects
function applyDithering(imageData) {
    const dither = settings.ditherStyle;
    
    if (dither === 'none') return imageData;

    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    if (dither === 'bayer') {
        const bayerMatrix = [
            [0, 8, 2, 10],
            [12, 4, 14, 6],
            [3, 11, 1, 9],
            [15, 7, 13, 5]
        ];

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                const threshold = (bayerMatrix[y % 4][x % 4] / 16 - 0.5) * 50;
                data[i] = clamp(data[i] + threshold);
                data[i + 1] = clamp(data[i + 1] + threshold);
                data[i + 2] = clamp(data[i + 2] + threshold);
            }
        }
    } else if (dither === 'floyd' || dither === 'atkinson') {
        // Floyd-Steinberg or Atkinson dithering
        const errorDiffusion = dither === 'floyd' 
            ? [[1, 0, 7/16], [1, 1, 3/16], [0, 1, 5/16], [-1, 1, 1/16]]
            : [[1, 0, 1/8], [2, 0, 1/8], [-1, 1, 1/8], [0, 1, 1/8], [1, 1, 1/8], [0, 2, 1/8]];

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                
                for (let c = 0; c < 3; c++) {
                    const oldPixel = data[i + c];
                    const newPixel = Math.round(oldPixel / 255) * 255;
                    data[i + c] = newPixel;
                    const error = oldPixel - newPixel;

                    for (let [dx, dy, weight] of errorDiffusion) {
                        const nx = x + dx;
                        const ny = y + dy;
                        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                            const ni = (ny * width + nx) * 4 + c;
                            data[ni] = clamp(data[ni] + error * weight);
                        }
                    }
                }
            }
        }
    }

    return imageData;
}

// Add noise effect
function applyNoise(imageData) {
    if (settings.noise === 0) return imageData;

    const data = imageData.data;
    const amount = settings.noise;

    for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * amount;
        data[i] = clamp(data[i] + noise);
        data[i + 1] = clamp(data[i + 1] + noise);
        data[i + 2] = clamp(data[i + 2] + noise);
    }

    return imageData;
}

// Clamp value between 0 and 255
function clamp(value) {
    return Math.max(0, Math.min(255, value));
}

// Pixelation effect
function applyPixelation(imageData) {
    const pixelSize = settings.pixelSize;
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.putImageData(imageData, 0, 0);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);

    // Calculate grid
    const cols = Math.ceil(width / pixelSize);
    const rows = Math.ceil(height / pixelSize);

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const x = col * pixelSize;
            const y = row * pixelSize;

            // Get average color for this pixel block
            let r = 0, g = 0, b = 0, count = 0;
            for (let py = 0; py < pixelSize && y + py < height; py++) {
                for (let px = 0; px < pixelSize && x + px < width; px++) {
                    const i = ((y + py) * width + (x + px)) * 4;
                    r += data[i];
                    g += data[i + 1];
                    b += data[i + 2];
                    count++;
                }
            }
            r = Math.round(r / count);
            g = Math.round(g / count);
            b = Math.round(b / count);

            // Fill the pixel block with average color
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(x, y, pixelSize, pixelSize);
        }
    }

    return ctx.getImageData(0, 0, width, height);
}

// Reset image
function resetImage() {
    settings = {
        pixelSize: 4,
        ditherStyle: 'none',
        colorDepth: 16,
        brightness: 0,
        contrast: 0,
        saturation: 0,
        filterStyle: 'none',
        noise: 0,
        blur: 0,
        sharpen: 0,
        scanlines: 0,
        vignette: 0,
        colorShift: 0,
        edgeDetect: false,
        emboss: false,
        invert: false,
        posterize: false,
        halftone: false,
        ascii: false
    };

    // Reset transformations
    imageScale = 1;
    imageX = 0;
    imageY = 0;

    // Reset all controls
    document.getElementById('pixelSlider').value = 4;
    document.getElementById('pixelValue').textContent = 4;
    document.getElementById('ditherStyle').value = 'none';
    document.getElementById('colorDepth').value = 16;
    document.getElementById('colorValue').textContent = 16;
    document.getElementById('brightness').value = 0;
    document.getElementById('brightnessValue').textContent = 0;
    document.getElementById('contrast').value = 0;
    document.getElementById('contrastValue').textContent = 0;
    document.getElementById('saturation').value = 0;
    document.getElementById('saturationValue').textContent = 0;
    document.getElementById('filterStyle').value = 'none';
    document.getElementById('noise').value = 0;
    document.getElementById('noiseValue').textContent = 0;
    document.getElementById('blur').value = 0;
    document.getElementById('blurValue').textContent = 0;
    document.getElementById('sharpen').value = 0;
    document.getElementById('sharpenValue').textContent = 0;
    document.getElementById('scanlines').value = 0;
    document.getElementById('scanlinesValue').textContent = 0;
    document.getElementById('vignette').value = 0;
    document.getElementById('vignetteValue').textContent = 0;
    document.getElementById('colorShift').value = 0;
    document.getElementById('colorShiftValue').textContent = 0;
    document.getElementById('edgeDetect').checked = false;
    document.getElementById('emboss').checked = false;
    document.getElementById('invert').checked = false;
    document.getElementById('posterize').checked = false;
    document.getElementById('halftone').checked = false;
    document.getElementById('ascii').checked = false;

    loadImage();
    updateStatus('Reset to original');
}

// Save image
function saveImage() {
    const link = document.createElement('a');
    const title = document.getElementById('windowTitle').textContent || 'My Computer';
    link.download = sanitizeFilename(title) + '.png';
    link.href = canvas.toDataURL();
    link.click();
    updateStatus('Image saved!');
}

// Save entire window as screenshot
async function saveAsWindow() {
    const mainWindow = document.getElementById('mainWindow');
    const title = document.getElementById('windowTitle').textContent || 'My Computer';
    
    try {
        // Use html2canvas library if available, otherwise use manual approach
        if (typeof html2canvas !== 'undefined') {
            const canvas = await html2canvas(mainWindow);
            const link = document.createElement('a');
            link.download = sanitizeFilename(title) + '-window.png';
            link.href = canvas.toDataURL();
            link.click();
        } else {
            // Fallback: Create a composite canvas
            const windowCanvas = document.createElement('canvas');
            const canvasElem = document.getElementById('mainCanvas');
            
            // Calculate exact window size based on actual content
            const titleBarHeight = 24;
            const menuBarHeight = 22;
            const statusBarHeight = 22;
            const padding = 10; // padding around canvas
            
            // Set canvas size to fit image exactly
            windowCanvas.width = canvasElem.width + (padding * 2);
            windowCanvas.height = canvasElem.height + titleBarHeight + menuBarHeight + statusBarHeight + (padding * 2);
            
            const wCtx = windowCanvas.getContext('2d');
            
            // Draw title bar
            const gradient = wCtx.createLinearGradient(0, 0, windowCanvas.width, 0);
            const themeColor = getThemeColor();
            gradient.addColorStop(0, themeColor);
            gradient.addColorStop(0.5, lightenColor(themeColor, 20));
            gradient.addColorStop(1, darkenColor(themeColor, 20));
            wCtx.fillStyle = gradient;
            wCtx.fillRect(0, 0, windowCanvas.width, titleBarHeight);
            
            // Draw title text
            wCtx.fillStyle = 'white';
            wCtx.font = 'bold 11px Tahoma';
            wCtx.fillText(title, 24, 16);
            
            // Draw menu bar
            wCtx.fillStyle = '#ECE9D8';
            wCtx.fillRect(0, titleBarHeight, windowCanvas.width, menuBarHeight);
            wCtx.fillStyle = 'black';
            wCtx.font = '11px Tahoma';
            wCtx.fillText('File  Edit  View  Help', 8, titleBarHeight + 14);
            
            // Draw window body background (white area for image)
            wCtx.fillStyle = 'white';
            const bodyY = titleBarHeight + menuBarHeight;
            const bodyHeight = windowCanvas.height - titleBarHeight - menuBarHeight - statusBarHeight;
            wCtx.fillRect(0, bodyY, windowCanvas.width, bodyHeight);
            
            // Draw main canvas content (centered with padding)
            if (canvasElem && canvasElem.width > 0) {
                const x = padding;
                const y = bodyY + padding;
                wCtx.drawImage(canvasElem, x, y, canvasElem.width, canvasElem.height);
            }
            
            // Draw status bar
            wCtx.fillStyle = '#ECE9D8';
            wCtx.fillRect(0, windowCanvas.height - statusBarHeight, windowCanvas.width, statusBarHeight);
            wCtx.strokeStyle = '#808080';
            wCtx.beginPath();
            wCtx.moveTo(0, windowCanvas.height - statusBarHeight);
            wCtx.lineTo(windowCanvas.width, windowCanvas.height - statusBarHeight);
            wCtx.stroke();
            
            wCtx.fillStyle = 'black';
            wCtx.font = '11px Tahoma';
            wCtx.fillText('1 object(s)', 8, windowCanvas.height - 8);
            
            const link = document.createElement('a');
            link.download = sanitizeFilename(title) + '-window.png';
            link.href = windowCanvas.toDataURL();
            link.click();
        }
        updateStatus('Window screenshot saved!');
    } catch (error) {
        console.error('Error saving window:', error);
        updateStatus('Error saving window screenshot');
    }
}

// Sanitize filename
function sanitizeFilename(name) {
    return name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
}

// Apply window theme
function applyWindowTheme(customColor = null) {
    const mainWindow = document.getElementById('mainWindow');
    const editorPanel = document.getElementById('editorPanel');
    const titleBars = document.querySelectorAll('.title-bar');
    
    let color1, color2, color3;
    
    if (windowTheme === 'custom' && customColor) {
        color1 = customColor;
        color2 = lightenColor(customColor, 30);
        color3 = darkenColor(customColor, 20);
    } else {
        switch (windowTheme) {
            case 'olive':
                color1 = '#6B8E23';
                color2 = '#9ACD32';
                color3 = '#556B2F';
                break;
            case 'silver':
                color1 = '#708090';
                color2 = '#B0C4DE';
                color3 = '#4F6877';
                break;
            default: // blue
                color1 = '#0054E3';
                color2 = '#1E90FF';
                color3 = '#003C74';
        }
    }
    
    titleBars.forEach(bar => {
        bar.style.background = `linear-gradient(to right, ${color1} 0%, ${color2} 8%, ${color2} 40%, ${color1} 88%, ${color3} 100%)`;
    });
}

// Color utilities
function lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255))
        .toString(16).slice(1);
}

function darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    return '#' + (0x1000000 + (R > 0 ? R : 0) * 0x10000 +
        (G > 0 ? G : 0) * 0x100 +
        (B > 0 ? B : 0))
        .toString(16).slice(1);
}

function getThemeColor() {
    switch (windowTheme) {
        case 'olive': return '#6B8E23';
        case 'silver': return '#708090';
        case 'custom': return document.getElementById('customColor').value;
        default: return '#0054E3';
    }
}

// Window focus management
function setupWindowFocus() {
    const windows = document.querySelectorAll('.window');
    
    windows.forEach(window => {
        window.addEventListener('mousedown', () => {
            // Remove active class from all windows
            windows.forEach(w => w.classList.remove('active'));
            // Add active class to clicked window
            window.classList.add('active');
            window.style.zIndex = ++zIndexCounter;
        });
    });
    
    // Set initial active window
    document.getElementById('mainWindow').classList.add('active');
}

// Update status
function updateStatus(message) {
    document.getElementById('statusText').textContent = message;
}

// Change window title
function changeTitle() {
    const titleInput = document.getElementById('titleInput');
    const windowTitle = document.getElementById('windowTitle');
    const newTitle = titleInput.value.trim();
    
    if (newTitle) {
        windowTitle.textContent = newTitle;
        updateStatus(`Title changed: ${newTitle}`);
    }
}

// Close editor
function closeEditor() {
    document.getElementById('editorPanel').style.display = 'none';
}

// Make window draggable
function makeDraggable(element, handle) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    
    handle.onmousedown = dragMouseDown;

    function dragMouseDown(e) {
        if (e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        element.style.top = (element.offsetTop - pos2) + "px";
        element.style.left = (element.offsetLeft - pos1) + "px";
        element.style.position = "absolute";
    }

    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

// Allow Enter key to change title
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && document.activeElement.id === 'titleInput') {
        changeTitle();
    }
});
