import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Um segundo `next dev` (ex.: com o login ligado, ao lado do dev de sempre)
  // precisa de outro diretório: dois servidores no mesmo `.next` se atropelam.
  // NEXT_DIST_DIR=.next-login yarn next dev -p 5512
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Só no `next dev`: o padrão descarta a página parada há ~60 s (ou além de 5 abertas), e
  // o bundle do canvas (todos os templates) leva 45–70 s para recompilar nesta base — voltar
  // ao /gerador depois de um /p recompilava tudo, e o funil estourava o timeout do reload.
  onDemandEntries: {
    maxInactiveAge: 60 * 60 * 1000,
    pagesBufferLength: 10,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
