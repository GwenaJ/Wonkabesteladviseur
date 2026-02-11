import { useCallback, useState } from "react";
import { UploadCloud, FileSpreadsheet, Loader2, X } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isAnalyzing: boolean;
}

export function FileUpload({ onFileSelect, isAnalyzing }: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      
      // Simulate progress for better UX
      setProgress(0);
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      // Trigger analysis
      onFileSelect(selectedFile);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/csv': ['.csv']
    },
    maxFiles: 1,
    disabled: isAnalyzing
  });

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setProgress(0);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-xl p-12 transition-all duration-300 ease-in-out cursor-pointer group",
          isDragActive ? "border-primary bg-primary/5 scale-[1.02]" : "border-gray-200 hover:border-primary/50 hover:bg-gray-50",
          file ? "bg-white border-solid border-gray-200" : "bg-white",
          isAnalyzing ? "pointer-events-none opacity-80" : ""
        )}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center justify-center text-center space-y-4">
          {file ? (
            <div className="w-full space-y-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="mx-auto w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-600 mb-2">
                <FileSpreadsheet className="w-8 h-8" />
              </div>
              <div>
                <p className="text-lg font-medium text-gray-900">{file.name}</p>
                <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
              </div>

              {isAnalyzing ? (
                <div className="w-full max-w-xs mx-auto space-y-2">
                  <div className="flex justify-between text-xs text-gray-500 font-medium uppercase tracking-wider">
                    <span>Analyseren...</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2 w-full bg-gray-100" />
                </div>
              ) : (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearFile}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                  <X className="w-4 h-4 mr-2" />
                  Verwijder bestand
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <p className="text-lg font-medium text-gray-900">
                  Sleep je bestellijst hierheen
                </p>
                <p className="text-sm text-gray-500">
                  of klik om te bladeren (.xlsx, .csv)
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
