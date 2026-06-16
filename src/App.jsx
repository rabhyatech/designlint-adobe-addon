import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { Dashboard } from './components/Dashboard';
import { IssueList } from './components/IssueList';
import { Recommendations } from './components/Recommendations';
import { BestFor } from './components/BestFor';
import { analyzeImage } from './engine/imageAnalyzer';
import { runImageDesignAudit } from './engine/auditEngine';

function App() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [designType, setDesignType] = useState('social-media-post');
  const [report, setReport] = useState(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState(null);
  const [auditComplete, setAuditComplete] = useState(false);
  const previewUrlRef = useRef(null);

  const clearAuditResults = useCallback(() => {
    setReport(null);
    setAuditError(null);
    setAuditComplete(false);
  }, []);

  const loadImageDimensions = useCallback((previewUrl) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.onerror = () => resolve(null);
      img.src = previewUrl;
    });
  }, []);

  const handleImageUpload = useCallback(
    async (file) => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }

      const previewUrl = URL.createObjectURL(file);
      previewUrlRef.current = previewUrl;
      const dimensions = await loadImageDimensions(previewUrl);

      setUploadedImage({ file, previewUrl, name: file.name, dimensions });
      clearAuditResults();
    },
    [loadImageDimensions, clearAuditResults]
  );

  const handleImageRemove = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setUploadedImage(null);
    clearAuditResults();
  }, [clearAuditResults]);

  const handleDesignTypeChange = useCallback(
    (type) => {
      setDesignType(type);
      clearAuditResults();
    },
    [clearAuditResults]
  );

  const handleRunAudit = useCallback(async () => {
    if (!uploadedImage || isAuditing) return;

    setIsAuditing(true);
    setAuditError(null);
    setAuditComplete(false);

    try {
      const analysis = await analyzeImage(uploadedImage.previewUrl, designType);
      await new Promise((resolve) => setTimeout(resolve, 900));

      const auditReport = runImageDesignAudit(analysis);
      setReport({
        ...auditReport,
        previewUrl: uploadedImage.previewUrl,
        fileName: uploadedImage.name,
      });
      setAuditComplete(true);
    } catch {
      setAuditError('Unable to analyze this image. Please try a different file.');
    } finally {
      setIsAuditing(false);
    }
  }, [uploadedImage, designType, isAuditing]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  return (
    <div className="app">
      <Header />

      <main className="app__main">
        <div className="app__layout">
          <aside className="app__sidebar">
            <InputPanel
              uploadedImage={uploadedImage}
              onImageUpload={handleImageUpload}
              onImageRemove={handleImageRemove}
              designType={designType}
              onDesignTypeChange={handleDesignTypeChange}
              onRunAudit={handleRunAudit}
              isAuditing={isAuditing}
              auditError={auditError}
              auditComplete={auditComplete}
            />
            <BestFor />
          </aside>

          <div className="app__content">
            <Dashboard report={report} />
            {report && (
              <>
                <IssueList issues={report.issues} />
                <Recommendations recommendations={report.recommendations} />
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>DesignLint MVP &mdash; Design Quality Checker for Adobe Express</p>
        <p className="footer__tagline">Like ESLint, but for design.</p>
      </footer>
    </div>
  );
}

export default App;
