export const getFullUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    // Hardcode port 5000 and ensure clean path (no double slashes)
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `http://127.0.0.1:5000${cleanPath}`;
};
