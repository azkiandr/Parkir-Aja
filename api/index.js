import { createApp } from '../backend/server.js';

const app = createApp({ serverless: true });

export default function handler(req, res) {
  const requestUrl = new URL(req.url || '/', 'http://vercel.local');
  const appPath = requestUrl.searchParams.get('__api_path');
  if (appPath) {
    requestUrl.searchParams.delete('__api_path');
    req.url = `${appPath}${requestUrl.search}`;
  }
  return app(req, res);
}
