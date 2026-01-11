"use client";

import React, { useRef, useEffect, useState } from 'react';

export default function SimpleEditor() {
  const editorRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);

  // Page size in pixels (8.5" x 11" at 96 DPI)
  const PAGE_HEIGHT = 1056; // 11 inches * 96 pixels per inch
  const MARGIN = 96; // 1 inch margin
  const CONTENT_HEIGHT = PAGE_HEIGHT - (MARGIN * 2); // 864 pixels

  // Function to count pages based on content height
  const countPages = () => {
    if (!editorRef.current) return;

    const totalHeight = editorRef.current.scrollHeight;
    const pages = Math.ceil(totalHeight / CONTENT_HEIGHT);
    setPageCount(pages);
  };

  // Count pages when content changes
  useEffect(() => {
    countPages();
  }, []);

  const handleInput = () => {
    countPages();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto" style={{ width: '816px' }}>
        {/* Header */}
        <div className="bg-white p-4 rounded-t-lg border-b">
          <h1 className="text-2xl font-bold">Simple Document Editor</h1>
          <p className="text-sm text-gray-600 mt-2">
            Page Count: {pageCount}
          </p>
        </div>

        {/* Editor */}
        <div className="bg-white p-24 min-h-screen">
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            suppressContentEditableWarning={true}
            className="outline-none min-h-[400px]"
            style={{ 
              fontFamily: 'Arial, sans-serif',
              fontSize: '16px',
              lineHeight: '1.6'
            }}
            dangerouslySetInnerHTML={{
              __html: `
                <h1 style="font-size: 24px; font-weight: bold; margin-bottom: 16px;">My First Document</h1>
                <p style="margin-bottom: 16px;">Start typing here. This is a simple editor that counts pages.</p>
                <p style="margin-bottom: 16px;">As you add more content, the page count will increase.</p>
              `
            }}
          />
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 p-4 rounded-b-lg">
          <h3 className="font-bold mb-2">How this works:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>The white box is your editor - you can type in it</li>
            <li>It measures how tall your content is</li>
            <li>Each page is 864 pixels tall (9 inches)</li>
            <li>It divides total height by page height to count pages</li>
          </ol>
        </div>
      </div>
    </div>
  );
}