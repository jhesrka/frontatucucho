import imageCompression from 'browser-image-compression';

/**
 * Optimiza una imagen reduciendo su tamaño y ajustando dimensiones.
 * @param {File} file - El archivo de imagen original.
 * @param {string} type - Tipo de imagen ('profile', 'post', 'story', 'product', 'business').
 * @returns {Promise<File>} - La imagen optimizada.
 */
export const optimizeImage = async (file, type = 'post') => {
    // 1. Validar tamaño máximo original (10MB)
    const MAX_SIZE_MB = 10;
    if (file.size / 1024 / 1024 > MAX_SIZE_MB) {
        throw new Error(`La imagen es demasiado pesada (${(file.size / 1024 / 1024).toFixed(2)} MB). El límite es ${MAX_SIZE_MB}MB.`);
    }

    // 2. Definir opciones según el tipo
    const options = {
        maxSizeMB: 1, // Meta: menos de 1MB
        maxWidthOrHeight: 1080, // Estándar Instagram/Web
        useWebWorker: true,
        fileType: 'image/webp', // Preferir WebP
        initialQuality: 0.8,
    };

    // Ajustes específicos por tipo (opcional)
    if (type === 'story') {
        options.maxWidthOrHeight = 1920; // Stories son verticales y más altas
    } else if (type === 'icon') {
        options.maxWidthOrHeight = 500;
        options.maxSizeMB = 0.2;
    }

    try {
        console.log(`Optimizing ${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)...`);
        const compressedFile = await imageCompression(file, options);
        console.log(`Optimized: ${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`);

        // Si la compresión falló y es más grande (raro) o error, devolver original? 
        // Mejor devolver comprimida.
        return compressedFile;
    } catch (error) {
        console.error("Error optimizando imagen:", error);
        throw error;
    }
};
