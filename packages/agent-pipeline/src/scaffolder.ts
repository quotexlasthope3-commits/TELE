import { ProjectState, PipelineStageResult, FileEntry } from './types';

const BASE_FILES: Record<string, string> = {
  'package.json': JSON.stringify({
    name: 'generated-app',
    version: '0.1.0',
    private: true,
    scripts: { dev: 'next dev', build: 'next build', start: 'next start' },
    dependencies: {
      next: '14.2.0',
      react: '^18.3.0',
      'react-dom': '^18.3.0',
      typescript: '^5.5.0',
      '@types/node': '^20.14.0',
      '@types/react': '^18.3.0',
      '@types/react-dom': '^18.3.0',
      tailwindcss: '^3.4.0',
      autoprefixer: '^10.4.0',
      postcss: '^8.4.0',
    },
  }, null, 2),
  'tsconfig.json': JSON.stringify({
    compilerOptions: {
      lib: ['dom', 'dom.iterable', 'esnext'],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: 'preserve',
      incremental: true,
      plugins: [{ name: 'next' }],
      paths: { '@/*': ['./*'] },
    },
    include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
    exclude: ['node_modules'],
  }, null, 2),
  'tailwind.config.ts': `import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: { extend: {} },
  plugins: [],
};
export default config;`,
  'postcss.config.js': `module.exports = { plugins: { tailwindcss: {}, autoprefixer: {} } };`,
  'next.config.js': `/** @type {import('next').NextConfig} */
const nextConfig = { output: 'standalone' };
module.exports = nextConfig;`,
  'app/globals.css': `@tailwind base;
@tailwind components;
@tailwind utilities;
body { background: #0B0C0E; color: #EDEDEF; }`,
  'app/layout.tsx': `export const metadata = { title: 'Generated App', description: 'Built with XCA Agent' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}`,
  'app/page.tsx': `export default function Home() { return <main className="p-8"><h1 className="text-2xl font-bold">Welcome</h1></main>; }`,
};

export class Scaffolder {
  async run(state: ProjectState): Promise<PipelineStageResult> {
    const files: Record<string, string> = { ...BASE_FILES };
    const messages: string[] = [];

    // Scaffold pages from spec
    for (const page of state.spec.pages) {
      const filePath = `app${page.route === '/' ? '' : page.route}/page.tsx`;
      files[filePath] = `export default function ${page.name.replace(/\s/g, '')}Page() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">${page.name}</h1>
      <p className="text-gray-400 mt-4">${page.description}</p>
    </main>
  );
}`;
      messages.push(`Creating \`${filePath}\`…`);
    }

    // Scaffold API routes if data models exist
    if (state.spec.dataModels.length > 0) {
      files['app/api/health/route.ts'] = `export async function GET() { return Response.json({ status: 'ok' }); }`;
      messages.push('Creating `app/api/health/route.ts`…');
    }

    // Scaffold auth if needed
    if (state.spec.authRequired) {
      files['app/login/page.tsx'] = `export default function LoginPage() {
  return <main className="p-8"><h1>Login</h1></main>;
}`;
      messages.push('Creating `app/login/page.tsx`…');
    }

    return {
      success: true,
      state: { ...state, fileTree: files },
      messages,
    };
  }
}
