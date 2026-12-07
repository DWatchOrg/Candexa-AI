'use client';
import dynamic from 'next/dynamic';

// Converted design (tools/dc2tsx). Client-only: the prototype logic reads window/localStorage.
const Proto = dynamic(() => import('@/dc/app/Proto'), { ssr: false });
export default function Page() { return <Proto />; }
