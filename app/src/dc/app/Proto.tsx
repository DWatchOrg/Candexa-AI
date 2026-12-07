'use client';
import './helmet.css';
import { Component } from './logic';
import { AppView } from './AppView';
import { DcHost } from './runtime';

export default function Proto() { return <DcHost Logic={Component} View={AppView} />; }
