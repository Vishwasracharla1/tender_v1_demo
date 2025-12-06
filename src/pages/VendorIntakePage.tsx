import { useState, useMemo, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '../components/Sidebar';
import { Filter, Upload, X, FileText, Loader2, AlertCircle, CheckCircle, Send } from 'lucide-react';
import { fetchVendorIntakeInstances, type VendorIntakeInstanceItem, uploadFileToCDN, interactWithVendorEvaluationAgent } from '../services/api';

interface VendorIntakePageProps {
  onNavigate: (page: 'intake' | 'evaluation' | 'benchmark' | 'integrity' | 'justification' | 'award' | 'leadership' | 'monitoring' | 'integration' | 'tender-article' | 'tender-overview' | 'tender-prebidding' | 'evaluation-breakdown' | 'evaluation-recommendation' | 'evaluation-gov-tender' | 'evaluation-matrix-vendor' | 'admin' | 'vendor-intake' | 'justification-composer-v1') => void;
}

interface Tender {
  id: string;
  title: string;
  department: string;
  category: string;
  dateCreated: string;
  status: 'evaluation' | 'locked' | 'completed';
}

interface UploadedFile {
  id: string;
  file: File;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  progress: number;
  cdn_url?: string;
}

export function VendorIntakePage({ onNavigate }: VendorIntakePageProps) {
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedTender, setSelectedTender] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [schemaInstances, setSchemaInstances] = useState<VendorIntakeInstanceItem[]>([]);
  const [isLoadingSchema, setIsLoadingSchema] = useState(true);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const hasFetchedRef = useRef(false);
  
  // Store all CDN URLs in one variable for agent payload
  const [cdnUrls, setCdnUrls] = useState<string[]>([]);
  
  // Agent submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Extract unique departments from schema instances
  const departmentsFromSchema = useMemo(() => {
    const deptSet = new Set<string>();
    schemaInstances.forEach((instance) => {
      // Try multiple possible field name variations
      const dept = (instance as any).department || (instance as any).Department || (instance as any).departmentName || 
                   (instance as any)['//department'] || (instance as any)['department'];
      if (dept && typeof dept === 'string' && dept.trim()) {
        deptSet.add(dept.trim());
      }
    });
    const departments = Array.from(deptSet).sort();
    console.log('📋 Extracted departments:', departments);
    return departments;
  }, [schemaInstances]);

  // Extract unique tenders from schema instances
  const tendersFromSchema = useMemo(() => {
    const tenderMap = new Map<string, Tender>();
    schemaInstances.forEach((instance, index) => {
      const inst = instance as any;
      // Try multiple possible field name variations for tender name - check lowercase first
      const tenderName = inst.tenderName || inst['tenderName'] || inst.tender || inst.Tender || 
                         inst.TenderName || inst.tender_name || inst['Tender Name'];
      // Try multiple possible field name variations for department - check lowercase first
      const department = inst.department || inst['department'] || inst.Department || 
                         inst.departmentName || inst['//department'] || inst['Department'];
      
      // Debug log for first few instances
      if (index < 3) {
        console.log(`🔍 Instance ${index}:`, {
          hasTenderName: !!tenderName,
          tenderNameValue: tenderName,
          hasDepartment: !!department,
          departmentValue: department,
          allKeys: Object.keys(inst)
        });
      }
      
      if (tenderName && typeof tenderName === 'string' && tenderName.trim()) {
        // Create a unique ID - use tenderId if available, otherwise generate from tenderName
        const tenderId = inst.tenderId ? String(inst.tenderId) : 
                         (instance.id ? String(instance.id) : 
                         tenderName.trim().replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '').toUpperCase());
        
        const tenderKey = tenderId || `TND-${tenderName.trim().replace(/\s+/g, '-').substring(0, 20)}`;
        
        if (!tenderMap.has(tenderKey)) {
          tenderMap.set(tenderKey, {
            id: tenderKey,
            title: tenderName.trim(),
            department: (department && typeof department === 'string') ? department.trim() : '',
            category: '',
            dateCreated: inst.timestamp ? new Date(inst.timestamp).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            status: 'evaluation',
          });
        }
      }
    });
    const tenders = Array.from(tenderMap.values());
    console.log('📋 Extracted tenders:', tenders);
    console.log('📋 Total tenders extracted:', tenders.length);
    console.log('📋 Tenders by department:', tenders.reduce((acc, t) => {
      const dept = t.department || '(no department)';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {} as Record<string, number>));
    return tenders;
  }, [schemaInstances]);

  // Fetch schema instances on mount
  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    const fetchSchemaData = async () => {
      try {
        setIsLoadingSchema(true);
        setSchemaError(null);
        console.log('Fetching vendor intake schema instances...');
        const instances = await fetchVendorIntakeInstances(100);
        setSchemaInstances(instances);
        console.log('✅ Vendor intake schema instances loaded:', instances);
        console.log('📊 Total instances:', instances.length);
        if (instances.length > 0) {
          console.log('📊 Sample instance structure:', instances[0]);
          console.log('📊 All field keys in first instance:', Object.keys(instances[0]));
          // Check for department and tenderName fields
          const sample = instances[0] as any;
          console.log('📊 Department value:', sample.department || sample.Department || sample['//department']);
          console.log('📊 TenderName value:', sample.tenderName || sample.tender || sample.Tender);
        }
      } catch (error) {
        console.error('❌ Error fetching vendor intake schema:', error);
        setSchemaError(error instanceof Error ? error.message : 'Failed to load schema data');
      } finally {
        setIsLoadingSchema(false);
      }
    };

    fetchSchemaData();
  }, []);

  // Update default selected tender when tenders are loaded
  useEffect(() => {
    if (tendersFromSchema.length > 0 && !selectedTender) {
      setSelectedTender(tendersFromSchema[0].id);
    }
  }, [tendersFromSchema, selectedTender]);
  
  // Sync CDN URLs array with uploaded files that have CDN URLs
  useEffect(() => {
    const urls = uploadedFiles
      .filter(file => file.cdn_url && file.status === 'completed')
      .map(file => file.cdn_url!);
    
    setCdnUrls(urls);
    
    // Console log all CDN URLs whenever they change
    if (urls.length > 0) {
      console.log('📋 All CDN URLs stored:', urls);
      console.log('📋 Total CDN URLs:', urls.length);
      urls.forEach((url, index) => {
        console.log(`  ${index + 1}. ${url}`);
      });
    }
  }, [uploadedFiles]);

  const filteredTenders = useMemo(() => {
    const filtered = tendersFromSchema.filter(tender => {
      if (selectedDepartment === 'all') return true;
      // Case-insensitive and trimmed comparison
      const tenderDept = (tender.department || '').trim();
      const selectedDept = selectedDepartment.trim();
      return tenderDept === selectedDept || tenderDept.toLowerCase() === selectedDept.toLowerCase();
    });
    console.log('🔍 Filtered tenders:', {
      selectedDepartment,
      totalTenders: tendersFromSchema.length,
      filteredCount: filtered.length,
      filteredTenders: filtered
    });
    return filtered;
  }, [selectedDepartment, tendersFromSchema]);

  const currentTender = filteredTenders.find(t => t.id === selectedTender) || filteredTenders[0];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const remainingSlots = 9 - uploadedFiles.length;
      const filesToAdd = files.slice(0, remainingSlots);
      handleFiles(filesToAdd);
    }
  };
  
  const handleFiles = async (files: File[]) => {
    const uploadPromises = files.map(async (file) => {
      const fileId = crypto.randomUUID();
      const tempFile: UploadedFile = {
        id: fileId,
        file,
        status: 'uploading',
        progress: 0,
      };
      
      // Add temporary file to show upload in progress
      setUploadedFiles(prev => [...prev, tempFile]);
      
      try {
        // Upload file to CDN
        console.log(`📤 Uploading file to CDN: ${file.name} (${file.size} bytes)`);
        const uploadResponse = await uploadFileToCDN(file, 'CMS');
        
        // Ensure CDN URL starts with https://cdn.gov-cloud.ai/_
        let cdnUrl = uploadResponse.cdn_url || '';
        if (cdnUrl && !cdnUrl.startsWith('https://cdn.gov-cloud.ai/_')) {
          console.warn(`⚠️ CDN URL doesn't start with expected prefix: ${cdnUrl}`);
        }
        
        console.log(`✅ File uploaded to CDN:`, {
          filename: file.name,
          cdn_url: cdnUrl,
        });
        
        // Update file with CDN URL and completed status
        const finalFile: UploadedFile = {
          ...tempFile,
          status: 'completed',
          cdn_url: cdnUrl,
        };
        
        // Update the file in the list
        setUploadedFiles(prev => prev.map(f => f.id === fileId ? finalFile : f));
        
        return finalFile;
      } catch (error) {
        console.error(`❌ Error uploading ${file.name}:`, error);
        
        // Update file with error status
        const errorFile: UploadedFile = {
          ...tempFile,
          status: 'error',
        };
        
        // Update the file in the list
        setUploadedFiles(prev => prev.map(f => f.id === fileId ? errorFile : f));
        
        return errorFile;
      }
    });
    
    // Wait for all uploads to complete
    const uploadedResults = await Promise.all(uploadPromises);
    
    // Extract and log all successful CDN URLs after all uploads complete
    const successfulCdnUrls = uploadedResults
      .filter(file => file.cdn_url && file.status === 'completed')
      .map(file => file.cdn_url!);
    
    if (successfulCdnUrls.length > 0) {
      console.log('📋 All CDN URLs after uploads complete:', successfulCdnUrls);
      console.log('📋 Total CDN URLs:', successfulCdnUrls.length);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    const remainingSlots = 9 - uploadedFiles.length;
    const filesToAdd = files.slice(0, remainingSlots);
    handleFiles(filesToAdd);
  };

  const removeFile = (id: string) => {
    const fileToRemove = uploadedFiles.find(f => f.id === id);
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
    
    // Remove CDN URL from array if it exists
    if (fileToRemove?.cdn_url) {
      setCdnUrls(prev => {
        const updated = prev.filter(url => url !== fileToRemove.cdn_url);
        console.log('📋 CDN URLs after removal:', updated);
        return updated;
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Get agent_output_matrix_structure from localStorage or construct from tender data
  const getAgentOutputMatrixStructure = (): string => {
    try {
      // Try to get from localStorage (set by tender prebidding page)
      const storedAgentResponses = localStorage.getItem('agentResponses');
      if (storedAgentResponses) {
        const agentResponses = JSON.parse(storedAgentResponses);
        if (Array.isArray(agentResponses) && agentResponses.length > 0) {
          // Construct the query structure from agent responses
          const agentOutputMatrixStructure = {
            agentresponse1: agentResponses[0]?.evaluation_matrix || agentResponses[0],
            agentresponse2: agentResponses[1] || agentResponses[0],
          };
          return JSON.stringify(agentOutputMatrixStructure);
        }
      }
      
      // If not found, return empty structure (will be populated by agent)
      return JSON.stringify({
        agentresponse1: {},
        agentresponse2: {},
      });
    } catch (error) {
      console.error('Error getting agent output matrix structure:', error);
      return JSON.stringify({
        agentresponse1: {},
        agentresponse2: {},
      });
    }
  };

  const handleSubmitDocuments = async () => {
    // Validate that files are uploaded
    if (cdnUrls.length === 0) {
      setSubmitError('Please upload at least one document before submitting.');
      return;
    }

    // Validate that all files are uploaded successfully
    const incompleteFiles = uploadedFiles.filter(f => f.status !== 'completed' || !f.cdn_url);
    if (incompleteFiles.length > 0) {
      setSubmitError('Please wait for all files to finish uploading before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Get agent output matrix structure
      const agentOutputMatrixStructure = getAgentOutputMatrixStructure();
      
      console.log('📤 Submitting documents to vendor evaluation agent:', {
        fileCount: cdnUrls.length,
        fileUrls: cdnUrls,
        queryLength: agentOutputMatrixStructure.length,
      });

      // Call the vendor evaluation agent
      const response = await interactWithVendorEvaluationAgent(
        agentOutputMatrixStructure,
        cdnUrls
      );

      console.log('✅ Vendor evaluation agent response:', response);

      // Store the response in localStorage for the evaluation matrix vendor page
      const vendorEvaluationResponse = {
        ...response,
        timestamp: new Date().toISOString(),
        fileUrls: cdnUrls,
      };
      localStorage.setItem('vendorEvaluationResponse', JSON.stringify(vendorEvaluationResponse));

      // Store tender and department info from Vendor Intake selections (not from agent response)
      const vendorIntakeMetadata = {
        tenderId: selectedTender || currentTender?.id || '',
        tenderName: currentTender?.title || '',
        department: selectedDepartment !== 'all' ? selectedDepartment : (currentTender?.department || ''),
      };
      localStorage.setItem('vendorIntakeMetadata', JSON.stringify(vendorIntakeMetadata));
      console.log('📋 Stored vendor intake metadata for ingestion:', {
        tenderId: vendorIntakeMetadata.tenderId,
        tenderName: vendorIntakeMetadata.tenderName,
        department: vendorIntakeMetadata.department,
        selectedTender,
        selectedDepartment,
        currentTender: currentTender?.id,
      });

      // Navigate to evaluation matrix vendor page
      onNavigate('evaluation-matrix-vendor');
    } catch (error) {
      console.error('❌ Error submitting documents to agent:', error);
      setSubmitError(error instanceof Error ? error.message : 'Failed to submit documents. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Sidebar currentPage="vendor-intake" onNavigate={onNavigate} />
      <div className="app-shell min-h-screen bg-gray-50 pb-24">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-[95rem] mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Vendor Intake
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  Upload vendor documents for evaluation
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-[95rem] mx-auto px-6 py-8 space-y-6">
          {/* Filters */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-2xl p-4 bg-white border border-indigo-200/50 shadow-lg"
          >
            <div className="absolute -right-16 -top-16 w-56 h-56 bg-gradient-to-br from-indigo-200 to-purple-200 opacity-30 blur-3xl pointer-events-none" />
            <div className="absolute -left-20 bottom-0 w-40 h-40 bg-gradient-to-tr from-purple-100 to-pink-100 opacity-40 blur-3xl pointer-events-none" />

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="relative flex items-center mb-4"
            >
              <div className="flex items-center gap-2">
                <motion.div 
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg"
                >
                  <Filter className="w-5 h-5 text-white" />
                </motion.div>
                <p className="text-xs font-semibold tracking-[0.3em] text-indigo-600 uppercase">
                  Filters
                </p>
              </div>
              <div className="flex-1 flex justify-center">
                <h2 className="text-lg font-semibold text-gray-900">
                  Select Department and Tender
                </h2>
              </div>
              <div className="w-[120px]"></div>
            </motion.div>

            {isLoadingSchema ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center py-8"
              >
                <Loader2 className="w-5 h-5 text-indigo-500 animate-spin mr-2" />
                <span className="text-sm text-indigo-600">Loading schema data...</span>
              </motion.div>
            ) : schemaError ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl"
              >
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-red-700">Error loading schema data</p>
                  <p className="text-xs text-red-600 mt-1">{schemaError}</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="relative grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <label className="block text-xs font-semibold text-gray-900 mb-2 tracking-wide">
                    Department
                  </label>
                  <motion.select
                    whileHover={{ scale: 1.02 }}
                    whileFocus={{ scale: 1.02 }}
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    disabled={isLoadingSchema}
                    className="w-full px-4 py-2.5 text-sm font-medium bg-white border border-indigo-200 rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-gray-900"
                  >
                    <option value="all">All Departments</option>
                    {departmentsFromSchema.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </motion.select>
                </motion.div>

                <motion.div
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <label className="block text-xs font-semibold text-gray-900 mb-2 tracking-wide">
                    Tender
                  </label>
                  <motion.select
                    whileHover={{ scale: 1.02 }}
                    whileFocus={{ scale: 1.02 }}
                    value={selectedTender}
                    onChange={(e) => setSelectedTender(e.target.value)}
                    disabled={isLoadingSchema}
                    className="w-full px-4 py-2.5 text-sm font-medium bg-white border border-indigo-200 rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-gray-900"
                  >
                    {isLoadingSchema ? (
                      <option value="">Loading tenders...</option>
                    ) : filteredTenders.length === 0 ? (
                      <option value="">
                        {selectedDepartment === 'all' 
                          ? 'No tenders available' 
                          : `No tenders found for ${selectedDepartment}`}
                      </option>
                    ) : (
                      filteredTenders.map((tender) => (
                        <option key={tender.id} value={tender.id}>
                          {tender.title}
                        </option>
                      ))
                    )}
                  </motion.select>
                  {/* Debug info - remove in production */}
                  {process.env.NODE_ENV === 'development' && filteredTenders.length === 0 && tendersFromSchema.length > 0 && (
                    <p className="text-xs text-orange-600 mt-1">
                      Debug: Found {tendersFromSchema.length} total tenders, but none match "{selectedDepartment}"
                    </p>
                  )}
                </motion.div>
              </motion.div>
            )}

            {(selectedDepartment !== 'all' || selectedTender) && !isLoadingSchema && !schemaError && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-4 pt-4 border-t border-indigo-200/50 flex items-center gap-2 flex-wrap"
              >
                <span className="text-xs text-indigo-700">
                  Selected: {currentTender?.title || 'No tender selected'}
                </span>
                {selectedDepartment !== 'all' && (
                  <span className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-100 rounded-full border border-indigo-300 shadow-sm">
                    {selectedDepartment}
                  </span>
                )}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedDepartment('all');
                    if (filteredTenders.length > 0) {
                      setSelectedTender(filteredTenders[0].id);
                    } else {
                      setSelectedTender('');
                    }
                  }}
                  className="ml-auto px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors duration-200"
                >
                  Clear filters
                </motion.button>
              </motion.div>
            )}
          </motion.section>

          {/* Document Upload Section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="relative overflow-hidden rounded-2xl p-6 bg-white border border-indigo-200/50 shadow-lg"
          >
            <div className="absolute -right-16 -top-16 w-56 h-56 bg-gradient-to-br from-indigo-200 to-purple-200 opacity-30 blur-3xl pointer-events-none" />
            <div className="absolute -left-20 bottom-0 w-40 h-40 bg-gradient-to-tr from-purple-100 to-pink-100 opacity-40 blur-3xl pointer-events-none" />

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="relative flex items-center mb-6"
            >
              <div className="flex items-center gap-2">
                <motion.div 
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg"
                >
                  <Upload className="w-5 h-5 text-white" />
                </motion.div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Upload Vendor Documents
                  </h2>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Accepts all document types (Maximum 9 files)
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Upload Area */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                uploadedFiles.length >= 9
                  ? 'border-gray-300 bg-gray-50'
                  : 'border-indigo-300 bg-indigo-50/30 hover:border-indigo-400 hover:bg-indigo-50/50 cursor-pointer'
              }`}
            >
              {uploadedFiles.length >= 9 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-gray-500"
                >
                  <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-sm">Maximum 9 files reached</p>
                  <p className="text-xs mt-1">Remove files to upload more</p>
                </motion.div>
              ) : (
                <>
                  <input
                    type="file"
                    id="file-upload"
                    multiple
                    accept="*/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={uploadedFiles.length >= 9}
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer block"
                  >
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Upload className="w-12 h-12 mx-auto mb-4 text-indigo-500" />
                    </motion.div>
                    <p className="text-sm text-gray-700 mb-1">
                      Drag and drop files here, or click to browse
                    </p>
                  </label>
                </>
              )}
            </motion.div>

            {/* Uploaded Files List */}
            {uploadedFiles.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6 space-y-3"
              >
                <h3 className="text-sm font-medium text-gray-900 mb-3 tracking-wide">
                  Uploaded Files ({uploadedFiles.length}/9)
                </h3>
                {uploadedFiles.map((file, index) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 truncate">
                        {file.file.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {formatFileSize(file.file.size)} • {file.file.type || 'Unknown type'}
                      </p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                      {file.status === 'uploading' && (
                        <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                      )}
                      {file.status === 'completed' && file.cdn_url && (
                        <span title={`CDN URL: ${file.cdn_url}`}>
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                        </span>
                      )}
                      {file.status === 'error' && (
                        <AlertCircle className="w-4 h-4 text-red-600" />
                      )}
                      {file.cdn_url && (
                        <span className="text-xs text-indigo-600 font-mono" title={file.cdn_url}>
                          CDN✓
                        </span>
                      )}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeFile(file.id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove file"
                        disabled={file.status === 'uploading'}
                      >
                        <X className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Submit Button */}
            {uploadedFiles.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mt-6 pt-6 border-t border-indigo-200/50"
              >
                {submitError && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                      <p className="text-sm text-red-700">{submitError}</p>
                    </div>
                  </motion.div>
                )}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmitDocuments}
                  disabled={isSubmitting || cdnUrls.length === 0 || uploadedFiles.some(f => f.status === 'uploading')}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Submitting to Agent...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Submit Documents for Evaluation</span>
                    </>
                  )}
                </motion.button>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  This will send your documents to the vendor evaluation agent for analysis
                </p>
              </motion.div>
            )}
          </motion.section>
        </main>
      </div>
    </>
  );
}

