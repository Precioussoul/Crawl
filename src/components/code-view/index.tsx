import "./code-theme.css"

import Prism from "prismjs"
import "prismjs/components/prism-jsx"
import "prismjs/components/prism-typescript"
import "prismjs/components/prism-tsx"
import "prismjs/components/prism-javascript"
import {useEffect} from "react"

const CodeView = ({lang, code}: {lang: string; code: string}) => {
  useEffect(() => {
    Prism.highlightAll()
  }, [code])
  return (
    <div className='p-2 bg-transparent border-none rounded-none m-0 text-xs  h-[calc(100vh-6.5rem)] overflow-y-auto'>
      <code className={`language-${lang}`}>{code}</code>
    </div>
  )
}

export default CodeView
