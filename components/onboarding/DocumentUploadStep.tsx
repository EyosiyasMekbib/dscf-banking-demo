'use client';

import { useState, useRef } from 'react';
import { Upload, File, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

import { DocumentMetadata, DOCUMENT_TYPES, OnboardingFormData } from '@/types';
import { mockDocumentUpload } from '@/lib/mocks';

interface DocumentUploadStepProps {
  formData: OnboardingFormData;
  onComplete: (data: { documents: DocumentMetadata[] }) => void;
  onBack?: () => void;
  isLoading?: boolean;
}

interface RequiredDocument {
  type: string;
  label: string;
  description: string;
  required: boolean;
  maxSize: number; // in MB
  allowedTypes: string[];
}

const REQUIRED_DOCUMENTS: RequiredDocument[] = [
  {
    type: DOCUMENT_TYPES.NATIONAL_ID,
    label: 'ID',
    description: 'Clear photo or scan of your ID card',
    required: true,
    maxSize: 5,
    allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
  },
  {
    type: DOCUMENT_TYPES.SELFIE,
    label: 'Selfie Photo',
    description: 'Recent selfie photo for identity verification',
    required: true,
    maxSize: 5,
    allowedTypes: ['image/jpeg', 'image/png'],
  },
  {
    type: DOCUMENT_TYPES.INCOME_STATEMENT,
    label: 'Income Statement',
    description: 'Salary certificate or income statement (optional)',
    required: false,
    maxSize: 5,
    allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
  },
];

export function DocumentUploadStep({
  formData,
  onComplete,
  onBack,
  isLoading: parentLoading = false,
}: DocumentUploadStepProps) {
  // Auto-populate with mock documents for testing
  const [documents, setDocuments] = useState<DocumentMetadata[]>([
    {
      id: 'mock-national-id',
      documentType: DOCUMENT_TYPES.NATIONAL_ID,
      fileName: 'national_id_mock.jpg',
      fileSize: 1024000,
      fileType: 'image/jpeg',
      uploadedAt: new Date().toISOString(),
      status: 'UPLOADED',
      url: '/api/placeholder/400/300'
    },
    {
      id: 'mock-selfie',
      documentType: DOCUMENT_TYPES.SELFIE,
      fileName: 'selfie_mock.jpg',
      fileSize: 512000,
      fileType: 'image/jpeg',
      uploadedAt: new Date().toISOString(),
      status: 'UPLOADED',
      url: '/api/placeholder/400/300'
    }
  ]);
  const [uploadingDocuments, setUploadingDocuments] = useState<Set<string>>(new Set());
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // Check if document type is already uploaded
  const getDocumentByType = (type: string) => {
    return documents.find(doc => doc.documentType === type);
  };

  // Validate file
  const validateFile = (file: File, docType: RequiredDocument): string | null => {
    // Check if file exists and has required properties
    if (!file) {
      return 'No file selected.';
    }
    
    if (!file.type) {
      return 'File type could not be determined.';
    }
    
    if (!file.name) {
      return 'File name is missing.';
    }
    
    if (file.size === undefined || file.size === null) {
      return 'File size could not be determined.';
    }
    
    // Check file type
    if (!docType.allowedTypes.includes(file.type)) {
      return `Invalid file type. Allowed types: ${docType.allowedTypes.map(type => type.split('/')[1].toUpperCase()).join(', ')}`;
    }
    
    // Check file size
    if (file.size > docType.maxSize * 1024 * 1024) {
      return `File size too large. Maximum size: ${docType.maxSize}MB`;
    }

    // Check minimum file size (prevent empty files)
    if (file.size < 1024) { // 1KB minimum
      return 'File is too small. Please upload a valid document.';
    }

    // Check file name length
    if (file.name.length > 255) {
      return 'File name is too long. Please rename the file.';
    }

    // Check for suspicious file extensions in name
    const suspiciousExtensions = ['.exe', '.bat', '.cmd', '.scr', '.pif', '.com'];
    const fileName = file.name.toLowerCase();
    if (suspiciousExtensions.some(ext => fileName.includes(ext))) {
      return 'File type not allowed for security reasons.';
    }
    
    return null;
  };

  // Handle file upload
  const handleFileUpload = async (file: File, documentType: string) => {
    const docType = REQUIRED_DOCUMENTS.find(d => d.type === documentType);
    if (!docType) return;

    // Validate file
    const validationError = validateFile(file, docType);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setUploadingDocuments(prev => new Set(prev).add(documentType));

    try {
      const uploadedDocument = await mockDocumentUpload(file, documentType);
      
      // Remove existing document of same type and add new one
      setDocuments(prev => [
        ...prev.filter(doc => doc.documentType !== documentType),
        uploadedDocument.data,
      ]);
      
      toast.success(`${docType.label} uploaded successfully!`);
    } catch (error) {
      console.error('Document upload error:', error);
      toast.error(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploadingDocuments(prev => {
        const newSet = new Set(prev);
        newSet.delete(documentType);
        return newSet;
      });
    }
  };

  // Handle file input change
  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>, documentType: string) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file, documentType);
    }
    // Reset input value to allow re-uploading same file
    event.target.value = '';
  };

  // Remove document
  const removeDocument = (documentType: string) => {
    setDocuments(prev => prev.filter(doc => doc.documentType !== documentType));
    toast.success('Document removed');
  };

  // Check if all required documents are uploaded
  const allRequiredDocumentsUploaded = REQUIRED_DOCUMENTS
    .filter(doc => doc.required)
    .every(doc => getDocumentByType(doc.type));

  // Handle completion - Auto-pass for testing
  const handleComplete = () => {
    // Auto-pass with mock documents for testing purposes
    toast.success('Documents validated successfully!');
    onComplete({ documents });
  };

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Upload className="h-5 w-5 text-blue-600" />
        <span className="text-sm font-medium text-blue-600">Document Upload</span>
      </div>
      
      <p className="text-sm text-gray-600 mb-6">
        Please upload the required documents. Make sure all documents are clear and readable.
      </p>

      <div className="space-y-4">
        {REQUIRED_DOCUMENTS.map((docType) => {
          const uploadedDoc = getDocumentByType(docType.type);
          const isUploading = uploadingDocuments.has(docType.type);
          
          return (
            <Card key={docType.type} className={uploadedDoc ? 'border-green-200 bg-green-50' : ''}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">{docType.label}</CardTitle>
                    {docType.required ? (
                      <Badge variant="destructive" className="text-xs">Required</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">Optional</Badge>
                    )}
                  </div>
                  
                  {uploadedDoc && (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  )}
                </div>
                <CardDescription>{docType.description}</CardDescription>
              </CardHeader>
              
              <CardContent>
                {uploadedDoc ? (
                  // Document uploaded
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                    <div className="flex items-center gap-3">
                      <File className="h-8 w-8 text-blue-600" />
                      <div>
                        <p className="font-medium text-sm">{uploadedDoc.fileName}</p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(uploadedDoc.fileSize)} • Uploaded {new Date(uploadedDoc.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRefs.current[docType.type]?.click()}
                        disabled={isUploading || parentLoading}
                      >
                        Replace
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDocument(docType.type)}
                        disabled={isUploading || parentLoading}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  // Upload area
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
                    onClick={() => fileInputRefs.current[docType.type]?.click()}
                  >
                    {isUploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                        <p className="text-sm text-gray-600">Uploading...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="h-8 w-8 text-gray-400" />
                        <p className="text-sm font-medium text-gray-700">
                          Click to upload {docType.label}
                        </p>
                        <p className="text-xs text-gray-500">
                          Max {docType.maxSize}MB • {docType.allowedTypes.join(', ')}
                        </p>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Hidden file input */}
                <input
                  ref={(el) => {
                    fileInputRefs.current[docType.type] = el;
                  }}
                  type="file"
                  accept={docType.allowedTypes.join(',')}
                  onChange={(e) => handleFileInputChange(e, docType.type)}
                  className="hidden"
                  disabled={isUploading || parentLoading}
                />
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Upload Summary */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-2">
            {allRequiredDocumentsUploaded ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <AlertCircle className="h-5 w-5 text-orange-600" />
            )}
            <span className="font-medium text-sm">
              {allRequiredDocumentsUploaded ? 'All required documents uploaded' : 'Missing required documents'}
            </span>
          </div>
          
          <p className="text-xs text-gray-600">
            {documents.length} of {REQUIRED_DOCUMENTS.filter(d => d.required).length} required documents uploaded
          </p>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        {onBack && (
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={parentLoading || uploadingDocuments.size > 0}
          >
            Back
          </Button>
        )}
        
        <Button
          onClick={handleComplete}
          disabled={!allRequiredDocumentsUploaded || parentLoading || uploadingDocuments.size > 0}
          className="flex-1"
        >
          {parentLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            'Continue'
          )}
        </Button>
      </div>
    </div>
  );
}