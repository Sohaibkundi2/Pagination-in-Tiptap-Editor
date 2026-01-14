"use client";

import React, { useRef, useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {Table} from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import { Bold, Italic, List, ListOrdered, Heading1, Heading2, Type, Printer, Download, TableIcon } from 'lucide-react';

export default function TiptapPaginationEditor() {
  const [pageCount, setPageCount] = useState(1);
  const [pageBreakPositions, setPageBreakPositions] = useState<number[]>([]);

  // A4 size in pixels at 96 DPI
  const PAGE_WIDTH = 794; // 8.27 inches
  const PAGE_HEIGHT = 1123; // 11.69 inches  
  const MARGIN = 96; // 1 inch
  const CONTENT_HEIGHT = PAGE_HEIGHT - (MARGIN * 2); // 931 pixels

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
        <li>A4 format (8.27" x 11.69") with 1-inch margins</li>
        <li>Real-time page break visualization</li>
        <li>Table support for structured data</li>
      </ul>
      
      <h2>Sample Table</h2>
      <table>
        <tr><th>Feature</th><th>Status</th></tr>
        <tr><td>Pagination</td><td>Working</td></tr>
        <tr><td>Tables</td><td>Supported</td></tr>
      </table>
      
      <p>As you type, page breaks are calculated by measuring each ProseMirror node individually.</p>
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
      const nodeHeight = node.getBoundingClientRect().height;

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

  const toggleBold = () => editor?.chain().focus().toggleBold().run();
  const toggleItalic = () => editor?.chain().focus().toggleItalic().run();
  const toggleBulletList = () => editor?.chain().focus().toggleBulletList().run();
  const toggleOrderedList = () => editor?.chain().focus().toggleOrderedList().run();
  const setHeading1 = () => editor?.chain().focus().toggleHeading({ level: 1 }).run();
  const setHeading2 = () => editor?.chain().focus().toggleHeading({ level: 2 }).run();
  const setParagraph = () => editor?.chain().focus().setParagraph().run();
  const insertTable = () => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();

  const handlePrint = () => window.print();

  const handleExport = () => {
    if (!editor) return;
    
    const html = editor.getHTML();
    const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Document Export</title>
  <style>
    @page { size: A4; margin: 1in; }
    body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.6; }
    h1 { font-size: 24pt; font-weight: bold; margin: 16pt 0 12pt 0; }
    h2 { font-size: 18pt; font-weight: bold; margin: 14pt 0 10pt 0; }
    p { margin: 10pt 0; }
    ul, ol { margin: 10pt 0; padding-left: 25pt; }
    li { margin: 5pt 0; }
    table { border-collapse: collapse; width: 100%; margin: 10pt 0; }
    th, td { border: 1px solid black; padding: 6pt; }
    th { background: #f0f0f0; }
  </style>
</head>
<body>${html}</body>
</html>`;
    
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!editor) {
    return <div className="flex items-center justify-center h-screen">Loading editor...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-200">
      
      <style>{`
        /* Print styles */
        @media print {
          body { margin: 0; padding: 0; background: white; }
          .no-print { display: none !important; }
          .page-break-line { display: block; page-break-before: always; height: 0; visibility: hidden; }
          @page { size: A4; margin: 1in; }
        }
        
        /* Page break visual */
        .page-break-line {
          position: relative;
          height: 40px;
          margin: 30px 0;
          user-select: none;
          pointer-events: none;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .page-break-line::before {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          top: 50%;
          height: 2px;
          background: linear-gradient(to right, transparent 0%, #3b82f6 50%, transparent 100%);
        }
        
        .page-break-line span {
          position: relative;
          background: white;
          padding: 4px 16px;
          font-size: 11px;
          color: #3b82f6;
          font-weight: 600;
          border-radius: 4px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          z-index: 1;
        }

        /* Editor content styles */
        .ProseMirror { outline: none; }
        
        .prose-editor {
          padding: ${MARGIN}px;
          min-height: ${CONTENT_HEIGHT}px;
          font-family: Arial, sans-serif;
          font-size: 11pt;
          line-height: 1.6;
          position: relative;
        }
        
        .prose-editor h1 {
          font-size: 24pt;
          font-weight: bold;
          margin: 16pt 0 12pt 0;
          line-height: 1.2;
          color: #000;
        }
        
        .prose-editor h2 {
          font-size: 18pt;
          font-weight: bold;
          margin: 14pt 0 10pt 0;
          line-height: 1.3;
          color: #000;
        }
        
        .prose-editor p {
          margin: 10pt 0;
          color: #000;
        }
        
        .prose-editor ul,
        .prose-editor ol {
          margin: 10pt 0;
          padding-left: 25pt;
        }
        
        .prose-editor li {
          margin: 5pt 0;
          color: #000;
        }
        
        .prose-editor table {
          border-collapse: collapse;
          width: 100%;
          margin: 10pt 0;
        }
        
        .prose-editor th,
        .prose-editor td {
          border: 1px solid #000;
          padding: 6pt;
          text-align: left;
        }
        
        .prose-editor th {
          background-color: #f0f0f0;
          font-weight: bold;
        }
        
        .prose-editor strong { font-weight: bold; }
        .prose-editor em { font-style: italic; }

        @media print {
          .prose-editor {
            padding: 0 !important;
            color: black;
          }
        }
      `}</style>

      {/* Toolbar */}
      <div className="bg-white border-b border-gray-300 sticky top-0 z-20 shadow-md no-print">
        <div className="mx-auto px-4 py-3" style={{ maxWidth: '900px' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button onClick={toggleBold} className={`p-2 rounded ${editor.isActive('bold') ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>
                <Bold className="w-4 h-4" />
              </button>
              <button onClick={toggleItalic} className={`p-2 rounded ${editor.isActive('italic') ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>
                <Italic className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-gray-300 mx-2" />
              <button onClick={setHeading1} className="p-2 rounded bg-gray-100 hover:bg-gray-200"><Heading1 className="w-4 h-4" /></button>
              <button onClick={setHeading2} className="p-2 rounded bg-gray-100 hover:bg-gray-200"><Heading2 className="w-4 h-4" /></button>
              <button onClick={setParagraph} className="p-2 rounded bg-gray-100 hover:bg-gray-200"><Type className="w-4 h-4" /></button>
              <div className="w-px h-6 bg-gray-300 mx-2" />
              <button onClick={toggleBulletList} className="p-2 rounded bg-gray-100 hover:bg-gray-200"><List className="w-4 h-4" /></button>
              <button onClick={toggleOrderedList} className="p-2 rounded bg-gray-100 hover:bg-gray-200"><ListOrdered className="w-4 h-4" /></button>
              <button onClick={insertTable} className="p-2 rounded bg-gray-100 hover:bg-gray-200" title="Insert Table"><TableIcon className="w-4 h-4" /></button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 font-medium">Page {pageCount}</span>
              <button onClick={handlePrint} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
                <Printer className="w-4 h-4 inline mr-1" /> Print
              </button>
              <button onClick={handleExport} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm">
                <Download className="w-4 h-4 inline mr-1" /> Export
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="p-8">
        <div className="mx-auto" style={{ maxWidth: '900px' }}>
          <div className="bg-white shadow-2xl" style={{ width: `${PAGE_WIDTH}px`, minHeight: `${PAGE_HEIGHT}px`, margin: '0 auto' }}>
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
                    topPosition += node.getBoundingClientRect().height;
                  }
                }
                
                return (
                  <div key={`break-${breakIndex}`} className="page-break-line" style={{ position: 'absolute', left: 0, right: 0, top: `${topPosition}px`, zIndex: 10 }}>
                    <span>Page {breakIndex + 1} | Page {breakIndex + 2}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600 no-print">
            <p>Built with Tiptap - A4 (8.27" x 11.69") - {pageCount} pages</p>
            <p className="mt-1 text-xs">Node-based pagination using editor.view.dom</p>
          </div>
        </div>
      </div>
    </div>
  );
}