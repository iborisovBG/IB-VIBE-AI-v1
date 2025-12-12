/**
 * @author Ivaylo Borisov
 * @email ivaylo@borisov.eu
 * @facebook https://www.facebook.com/einsteineee/
 * @instagram https://www.instagram.com/iborisov93/
 */

import Prism from "prismjs";
import { useEffect } from "react";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-typescript";

import "./code-theme.css";

interface Props {
  code: string;
  lang: string;
};

export const CodeView = ({
  code,
  lang
}: Props) => {
  useEffect(() => {
    Prism.highlightAll();
  }, [code]);

  return (
    <pre
      className="p-2 bg-transparent border-none rounded-none m-0 text-xs"
    >
      <code className={`language-${lang}`}>
        {code}
      </code>
    </pre>
  );
};
