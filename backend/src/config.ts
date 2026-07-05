import path from 'path';

// process.cwd() dipakai supaya path tetap konsisten baik saat dev (tsx)
// maupun production (node dist/server.js).
export const UPLOAD_DIR = path.join(process.cwd(), 'uploads');