import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { UPLOAD_DIR } from './config';

import authRouter               from './routes/auth';
import jobsRouter               from './routes/jobs';
import favoritesRouter          from './routes/favorites';
import applicationsRouter       from './routes/applications';
import recruiterJobsRouter      from './routes/recruiterJobs';
import recruiterAppsRouter      from './routes/recruiterApplications';
import recruiterCompanyRouter   from './routes/recruiterCompany';
import recruiterStatsRouter     from './routes/recruiterStats';
import profileRouter from './routes/profile';

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:3000' }));
app.use(express.json());

// Logo publik. CV TIDAK publik — diunduh lewat endpoint ber-token.
app.use('/uploads/logos', express.static(path.join(UPLOAD_DIR, 'logos')));

app.use('/api/auth',                    authRouter);
app.use('/api/jobs',                    jobsRouter);
app.use('/api/favorites',               favoritesRouter);
app.use('/api/applications',            applicationsRouter);
app.use('/api/recruiter/jobs',          recruiterJobsRouter);
app.use('/api/recruiter/applications',  recruiterAppsRouter);
app.use('/api/recruiter/company',       recruiterCompanyRouter);
app.use('/api/recruiter/stats',         recruiterStatsRouter);
app.use('/api/profile', profileRouter);

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => console.log(`🚀  API berjalan di http://localhost:${PORT}`));