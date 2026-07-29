'use client';
import { useEffect, useRef } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

export function TerminalPanel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<XTerm | null>(null);

  useEffect(() => {
    if (!containerRef.current || termRef.current) return;

    const term = new XTerm({
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 13,
      theme: {
        background: '#0B0C0E',
        foreground: '#EDEDEF',
        cursor: '#5B8CFF',
        selectionBackground: 'rgba(91, 140, 255, 0.3)',
        black: '#141517',
        red: '#E85B5B',
        green: '#3DD68C',
        yellow: '#E8B339',
        blue: '#5B8CFF',
        magenta: '#E85B5B',
        cyan: '#4FB3D9',
        white: '#EDEDEF',
      },
      cursorBlink: true,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);
    fitAddon.fit();

    term.writeln('[1;34mXCA Agent Terminal[0m');
    term.writeln('[38;5;240mReady. Build output will appear here.[0m');
    term.writeln('');

    termRef.current = term;

    return () => {
      term.dispose();
      termRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="h-full w-full p-2" />;
}
