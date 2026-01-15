'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {Table} from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import { useEffect, useState } from 'react';
import { Bold, Italic, List, ListOrdered, Heading, Type, Printer, FileDown, Grid3x3 } from 'lucide-react';

export default function TiptapPaginationEditor() {
  const [pageCount, setPageCount] = useState(1);
  const [pageBreakPositions, setPageBreakPositions] = useState<number[]>([]);

  // A4 size in pixels at 96 DPI
  const PAGE_WIDTH = 816;
  const PAGE_HEIGHT = 1056;
  const MARGIN = 96;
  const CONTENT_HEIGHT = PAGE_HEIGHT - (MARGIN * 2);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2] },
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: `
      <h1>Legal Document Template</h1>
      <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
      <p>This is a professional Tiptap-based document editor with real-time pagination for legal documents.</p>
      
      <h2>Key Features</h2>
      <ul>
        <li>Built with Tiptap and ProseMirror</li>
        <li>A4/Letter format (8.5" x 11") with 1-inch margins</li>
        <li>Real-time page break visualization</li>
        <li>Table support for structured data</li>
        <li>Fully editable with toolbar controls</li>
      </ul>
      
      <h2>Sample Table</h2>
      <table>
        <tr><th>Feature</th><th>Status</th></tr>
        <tr><td>Pagination</td><td>✓ Working</td></tr>
        <tr><td>Tables</td><td>✓ Supported</td></tr>
        <tr><td>Export</td><td>✓ PDF/DOCX</td></tr>
      </table>
      
      <p>As you type, page breaks are calculated by measuring each ProseMirror node individually. The blue lines show exactly where pages will break when printed.</p>
      
      <h2>How It Works</h2>
      <p>The editor measures the height of each content block (paragraph, heading, list, table) and calculates when the cumulative height exceeds one page. Visual indicators appear at page boundaries.</p>
      
      <p>Try adding more content below to see automatic page break calculation in action. You can paste large amounts of text or insert tables to test the pagination system.</p>
    `,
    editorProps: {
      attributes: { class: 'prose-editor' },
    },
  });

  const calculatePageBreaks = () => {
    if (!editor) return;

    const editorDOM = editor.view.dom;
    if (!editorDOM) return;

    const positions: number[] = [];
    let currentPageHeight = 0;
    let pageNumber = 1;

    const children = editorDOM.children;
    
    for (let i = 0; i < children.length; i++) {
      const node = children[i] as HTMLElement;
      const nodeHeight = node.offsetHeight;

      if (currentPageHeight + nodeHeight > CONTENT_HEIGHT && currentPageHeight > 0) {
        positions.push(i);
        currentPageHeight = nodeHeight;
        pageNumber++;
      } else {
        currentPageHeight += nodeHeight;
      }
    }

    setPageBreakPositions(positions);
    setPageCount(pageNumber);
  };

  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      setTimeout(calculatePageBreaks, 50);
    };

    editor.on('update', handleUpdate);
    editor.on('create', handleUpdate);

    return () => {
      editor.off('update', handleUpdate);
      editor.off('create', handleUpdate);
    };
  }, [editor]);

  useEffect(() => {
    if (editor) {
      setTimeout(calculatePageBreaks, 200);
    }
  }, [editor]);

  const handlePrint = () => window.print();

  const handleExport = () => {
    if (!editor) return;
    
    const html = editor.getHTML();
    const fullHtml = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
<head>
  <meta charset="UTF-8">
  <title>Legal Document</title>
  <style>
    @page { size: A4; margin: 1in; }
    body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.6; margin: 0; padding: 0; }
    h1 { font-size: 24pt; font-weight: bold; margin: 16pt 0 12pt 0; }
    h2 { font-size: 18pt; font-weight: bold; margin: 14pt 0 10pt 0; }
    p { margin: 10pt 0; }
    ul, ol { margin: 10pt 0; padding-left: 25pt; }
    li { margin: 5pt 0; }
    table { border-collapse: collapse; width: 100%; margin: 10pt 0; }
    th, td { border: 1px solid black; padding: 6pt; }
    th { background: #f0f0f0; font-weight: bold; }
    strong { font-weight: bold; }
    em { font-style: italic; }
  </style>
</head>
<body>${html}</body>
</html>`;
    
    const blob = new Blob([fullHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'legal-document.doc';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!editor) {
    return <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading editor...</p>
      </div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <style jsx global>{`
        @media print {
          body { margin: 0; padding: 0; background: white; }
          .no-print { display: none !important; }
          @page { size: A4; margin: 1in; }
        }
        
        .page-break-indicator {
          position: absolute;
          left: 0;
          right: 0;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          user-select: none;
          pointer-events: none;
          z-index: 10;
        }
        
        .page-break-indicator::before {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          top: 50%;
          height: 2px;
          background: linear-gradient(to right, transparent 0%, #3b82f6 20%, #3b82f6 80%, transparent 100%);
          box-shadow: 0 0 4px rgba(59, 130, 246, 0.5);
        }
        
        .page-break-indicator span {
          position: relative;
          background: white;
          padding: 4px 16px;
          font-size: 11px;
          color: #3b82f6;
          font-weight: 600;
          border-radius: 12px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          z-index: 1;
        }

        .ProseMirror { outline: none; }
        
        .prose-editor {
          padding: ${MARGIN}px;
          min-height: ${CONTENT_HEIGHT}px;
          font-family: Arial, sans-serif;
          font-size: 16px;
          line-height: 1.6;
          position: relative;
        }
        
        .prose-editor h1 {
          font-size: 2em;
          font-weight: bold;
          margin: 0.67em 0;
          line-height: 1.2;
        }
        
        .prose-editor h2 {
          font-size: 1.5em;
          font-weight: bold;
          margin: 0.75em 0;
          line-height: 1.3;
        }
        
        .prose-editor p {
          margin: 0.75em 0;
        }
        
        .prose-editor ul,
        .prose-editor ol {
          margin: 0.75em 0;
          padding-left: 1.5em;
        }
        
        .prose-editor li {
          margin: 0.25em 0;
        }
        
        .prose-editor table {
          border-collapse: collapse;
          width: 100%;
          margin: 1em 0;
        }
        
        .prose-editor th,
        .prose-editor td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
        }
        
        .prose-editor th {
          background-color: #f3f4f6;
          font-weight: bold;
        }
        
        .prose-editor strong { font-weight: bold; }
        .prose-editor em { font-style: italic; }

        @media print {
          .prose-editor {
            padding: 0 !important;
          }
          .page-break-indicator {
            display: none !important;
          }
        }
      `}</style>

      {/* Toolbar */}
      <div className="bg-white border-b border-gray-300 sticky top-0 z-20 shadow-sm no-print">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1">
              <button 
                onClick={() => editor.chain().focus().toggleBold().run()} 
                className={`p-2 rounded transition-colors ${editor.isActive('bold') ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                title="Bold (Ctrl+B)"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button 
                onClick={() => editor.chain().focus().toggleItalic().run()} 
                className={`p-2 rounded transition-colors ${editor.isActive('italic') ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                title="Italic (Ctrl+I)"
              >
                <Italic className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-gray-300 mx-2" />
              <button 
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} 
                className={`p-2 rounded transition-colors ${editor.isActive('heading', { level: 1 }) ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                title="Heading 1"
              >
                <Heading className="w-4 h-4" />
              </button>
              <button 
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} 
                className={`p-2 rounded transition-colors ${editor.isActive('heading', { level: 2 }) ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                title="Heading 2"
              >
                <Type className="w-4 h-4" />
              </button>
              <button 
                onClick={() => editor.chain().focus().setParagraph().run()} 
                className="p-2 rounded bg-gray-100 hover:bg-gray-200 transition-colors"
                title="Paragraph"
              >
                <Type className="w-3 h-3" />
              </button>
              <div className="w-px h-6 bg-gray-300 mx-2" />
              <button 
                onClick={() => editor.chain().focus().toggleBulletList().run()} 
                className={`p-2 rounded transition-colors ${editor.isActive('bulletList') ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </button>
              <button 
                onClick={() => editor.chain().focus().toggleOrderedList().run()} 
                className={`p-2 rounded transition-colors ${editor.isActive('orderedList') ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                title="Numbered List"
              >
                <ListOrdered className="w-4 h-4" />
              </button>
              <button 
                onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} 
                className="p-2 rounded bg-gray-100 hover:bg-gray-200 transition-colors" 
                title="Insert Table"
              >
                <Grid3x3 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 font-medium bg-gray-50 px-3 py-1 rounded">{pageCount} {pageCount === 1 ? 'page' : 'pages'}</span>
              <button 
                onClick={handlePrint} 
                className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm flex items-center gap-1 transition-colors"
              >
                <Printer className="w-4 h-4" /> PDF
              </button>
              <button 
                onClick={handleExport} 
                className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 text-sm flex items-center gap-1 transition-colors"
              >
                <FileDown className="w-4 h-4" /> DOCX
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="p-8 print:p-0">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white shadow-lg print:shadow-none mx-auto" style={{ width: `${PAGE_WIDTH}px`, minHeight: `${PAGE_HEIGHT}px` }}>
            <div style={{ position: 'relative' }}>
              <EditorContent editor={editor} />
              
              {pageBreakPositions.map((nodeIndex, breakIndex) => {
                if (!editor) return null;
                
                const editorDOM = editor.view.dom;
                const targetNode = editorDOM.children[nodeIndex] as HTMLElement;
                
                if (!targetNode) return null;
                
                let topPosition = MARGIN;
                for (let i = 0; i < nodeIndex; i++) {
                  const node = editorDOM.children[i] as HTMLElement;
                  if (node) {
                    topPosition += node.offsetHeight;
                  }
                }
                
                return (
                  <div 
                    key={`break-${breakIndex}`} 
                    className="page-break-indicator no-print" 
                    style={{ top: `${topPosition - 20}px` }}
                  >
                    <span>Page {breakIndex + 2}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 text-center text-sm text-gray-600 no-print">
            <p className="font-medium">A4/Letter (8.5" × 11") • 1" margins • {pageCount} {pageCount === 1 ? 'page' : 'pages'}</p>
            <p className="text-xs mt-1 text-gray-500">Click anywhere to edit • Blue lines show page breaks</p>
          </div>
        </div>
      </div>
    </div>
  );
}