'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, CheckCircle, XCircle, Copy, Image as ImageIcon } from 'lucide-react';

export default function MediaUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    url?: string;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setResult(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setResult({
          success: true,
          message: data.message,
          url: data.url,
        });
      } else {
        setResult({
          success: false,
          message: data.error || 'Upload failed',
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: 'Network error. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('URL copied to clipboard!');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold">Media Upload</h1>
        <p className="text-gray-500 mt-2">Upload event banner images</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Image
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            {/* File Input */}
            <div className="border-2 border-dashed rounded-lg p-8">
              <div className="text-center space-y-4">
                {preview ? (
                  <div className="space-y-4">
                    <img
                      src={preview}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded-lg"
                    />
                    <p className="text-sm text-gray-600">{file?.name}</p>
                    <p className="text-xs text-gray-500">
                      Size: {((file?.size || 0) / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <>
                    <ImageIcon className="h-16 w-16 mx-auto text-gray-400" />
                    <div>
                      <label
                        htmlFor="file"
                        className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Click to upload
                      </label>
                      <p className="text-sm text-gray-500 mt-1">
                        or drag and drop
                      </p>
                    </div>
                  </>
                )}
                <Input
                  id="file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className={preview ? '' : 'hidden'}
                  disabled={loading}
                />
                <p className="text-xs text-gray-500">
                  Supported formats: JPG, PNG, WEBP (max 5MB)
                </p>
              </div>
            </div>

            {/* Upload Button */}
            {file && (
              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Uploading...' : 'Upload Image'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFile(null);
                    setPreview('');
                    setResult(null);
                  }}
                >
                  Clear
                </Button>
              </div>
            )}
          </form>

          {/* Result */}
          {result && (
            <div
              className={`mt-6 p-4 rounded-lg ${
                result.success
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {result.success ? (
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p
                    className={`font-medium ${
                      result.success ? 'text-green-800' : 'text-red-800'
                    }`}
                  >
                    {result.message}
                  </p>

                  {result.success && result.url && (
                    <div className="mt-3 space-y-2">
                      <p className="text-sm font-medium text-green-700">Image URL:</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 bg-white p-2 rounded text-xs break-all border">
                          {result.url}
                        </code>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(result.url!)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                      <img
                        src={result.url}
                        alt="Uploaded"
                        className="mt-2 max-w-full rounded-lg border"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Usage Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-gray-600">
          <p>1. Select an image file (JPG, PNG, or WEBP format)</p>
          <p>2. Preview will be shown before uploading</p>
          <p>3. Click "Upload Image" to upload to the server</p>
          <p>4. Copy the generated URL to use in event creation</p>
          <p className="mt-4 text-xs text-gray-500">
            Note: Uploaded images are stored in the <code className="bg-gray-100 px-1 py-0.5 rounded">/public/uploads/</code> directory
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
