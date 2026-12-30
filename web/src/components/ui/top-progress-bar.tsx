'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export function TopProgressBar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    setVisible(true);
    setWidth(35);
    const t1 = setTimeout(() => setWidth(80), 90);
    const t2 = setTimeout(() => setWidth(100), 220);
    const t3 = setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 420);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed top-0 left-0 right-0 z-[100] h-0.5 bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-[#0F3D2E] via-[#C89D3C] to-[#0F3D2E] transition-all duration-200 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
