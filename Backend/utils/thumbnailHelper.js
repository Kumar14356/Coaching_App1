/**
 * Generate placeholder thumbnail URL using via.placeholder.com
 * @param {string} text - Text to display in placeholder
 * @param {number} width - Width in pixels (default: 300)
 * @param {number} height - Height in pixels (default: 200)
 * @returns {string} Placeholder URL
 */
function generatePlaceholderThumbnail(text = 'Course', width = 300, height = 200) {
    const encodedText = encodeURIComponent(text.substring(0, 30));
    return `https://via.placeholder.com/${width}x${height}?text=${encodedText}`;
}

/**
 * Get thumbnail URL - returns placeholder if not provided
 * @param {string} uploadedUrl - Uploaded thumbnail path
 * @param {string} courseTitle - Course title for fallback placeholder
 * @returns {string} Thumbnail URL
 */
function getThumbnailUrl(uploadedUrl, courseTitle = 'Course') {
    if (uploadedUrl) {
        // If it's already a full URL, return as-is
        if (uploadedUrl.startsWith('http')) {
            return uploadedUrl;
        }
        // If it's a local path, prepend server URL if needed
        if (uploadedUrl.startsWith('/uploads')) {
            return uploadedUrl;
        }
    }
    // Fallback to placeholder
    return generatePlaceholderThumbnail(courseTitle);
}

module.exports = {
    generatePlaceholderThumbnail,
    getThumbnailUrl,
};