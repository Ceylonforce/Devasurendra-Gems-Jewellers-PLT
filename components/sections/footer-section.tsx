'use client';

import { FooterDark } from '@/components/ui/footer-dark';
import { FooterLight } from '@/components/ui/footer-light';

export function FooterSection() {
  return (
    <>
      <div className="dark:hidden">
        <FooterLight />
      </div>
      <div className="hidden dark:block">
        <FooterDark />
      </div>
    </>
  );
}

export { FooterDark, FooterLight };
export default FooterSection;
