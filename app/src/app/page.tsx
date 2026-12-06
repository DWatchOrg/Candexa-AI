import { redirect } from 'next/navigation';
// The marketing site is web/ (candexa.ai). This app serves app.candexa.ai.
export default function Root() { redirect('/sign-in'); }
