import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import { Card } from 'primereact/card';
import { Toast } from 'primereact/toast';
import { useRef } from 'react';


const IntegrationConfig = ({ isOpen, onClose, onApply, checks = [] }) => {
  const [localChecks, setLocalChecks] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [selectedCheck, setSelectedCheck] = useState(null);
  const [loading, setLoading] = useState(false);
  const toast = useRef(null);

  useEffect(() => {
    if (checks.length > 0) {
      setLocalChecks(checks.map(check => ({
        ...check,
        originalLookBackDays: check.look_back_days,
        customLookBackDays: check.look_back_days || 1,
        originalSqlQuery: check.sql_query || '',
        customSqlQuery: check.sql_query || ''
      })));
    }
  }, [checks]);  const handleLookBackDaysChange = (checkName, value) => {
    const newValue = Math.max(1, Math.min(7, value || 1));

    setLocalChecks(prev => prev.map(check =>
      check.name === checkName
        ? { ...check, customLookBackDays: newValue }
        : check
    ));

    setHasChanges(true);
  };

  const handleSqlChange = (checkName, value) => {
    setLocalChecks(prev => prev.map(check =>
      check.name === checkName
        ? { ...check, customSqlQuery: value }
        : check
    ));

    setHasChanges(true);
  };

  const handleSelectCheck = (check) => {
    setSelectedCheck(check);
  };

  const handleReset = () => {
    setLocalChecks(prev => prev.map(check => ({
      ...check,
      customLookBackDays: check.originalLookBackDays || 1,
      customSqlQuery: check.originalSqlQuery || ''
    })));
    setHasChanges(false);
    setSelectedCheck(null);
    toast.current?.show({
      severity: 'info',
      summary: 'Reset Complete',
      detail: 'All changes have been reset to original values',
      life: 3000
    });
  };

  const handleApply = async () => {
    setLoading(true);
    try {
      // Create configuration object for checks that have custom windows or SQL
      const customConfig = {};
      localChecks.forEach(check => {
        const hasLookBackChanges = check.customLookBackDays !== check.originalLookBackDays;
        const hasSqlChanges = check.customSqlQuery !== check.originalSqlQuery;

        if (hasLookBackChanges || hasSqlChanges) {
          customConfig[check.name] = {
            ...(hasLookBackChanges && { lookBackDays: check.customLookBackDays }),
            ...(hasSqlChanges && { sqlQuery: check.customSqlQuery })
          };
        }
      });

      await onApply(customConfig);
      setHasChanges(false);
      toast.current?.show({
        severity: 'success',
        summary: 'Configuration Applied',
        detail: 'Integration check configuration has been updated successfully',
        life: 3000
      });
      onClose();
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to apply configuration changes',
        life: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  const formatSql = (sql) => {
    try {
      return sql
        .replace(/\bSELECT\b/gi, '\nSELECT')
        .replace(/\bFROM\b/gi, '\nFROM')
        .replace(/\bWHERE\b/gi, '\nWHERE')
        .replace(/\bGROUP BY\b/gi, '\nGROUP BY')
        .replace(/\bORDER BY\b/gi, '\nORDER BY')
        .replace(/\bHAVING\b/gi, '\nHAVING')
        .replace(/\bJOIN\b/gi, '\nJOIN')
        .replace(/\bUNION\b/gi, '\nUNION')
        .trim();
    } catch (e) {
      return sql;
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.current?.show({
        severity: 'success',
        summary: 'Copied',
        detail: 'SQL query copied to clipboard',
        life: 2000
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Copy Failed',
        detail: 'Failed to copy to clipboard',
        life: 3000
      });
    }
  };  const getCheckTypeColor = (checkType) => {
    switch (checkType) {
      case 'CONFIG':
        return 'info';
      case 'BIGQUERY':
        return 'success';
      case 'API':
        return 'warning';
      default:
        return null;
    }
  };

  const getCheckTypeIcon = (checkType) => {
    switch (checkType) {
      case 'CONFIG':
        return 'pi pi-cog';
      case 'BIGQUERY':
        return 'pi pi-database';
      case 'API':
        return 'pi pi-cloud';
      default:
        return 'pi pi-circle';
    }
  };  const headerElement = (
    <div className="flex items-center space-x-2">
      <i className="pi pi-cog text-xl text-blue-600"></i>
      <span className="font-semibold">Integration Check Configuration</span>
    </div>
  );

  const footerContent = (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center space-x-2">
        {hasChanges ? (
          <>
            <i className="pi pi-circle-fill text-green-500 text-xs animate-pulse"></i>
            <span className="text-sm text-gray-600">Unsaved changes</span>
          </>
        ) : (
          <>
            <i className="pi pi-circle-fill text-gray-400 text-xs"></i>
            <span className="text-sm text-gray-600">No changes</span>
          </>
        )}
      </div>
      <div className="flex items-center space-x-2">
        <Button
          label="Reset"
          icon="pi pi-refresh"
          outlined
          size="small"
          onClick={handleReset}
          disabled={!hasChanges}
          severity="secondary"
        />
        <Button
          label="Cancel"
          icon="pi pi-times"
          outlined
          size="small"
          onClick={onClose}
          severity="secondary"
        />
        <Button
          label="Apply Changes"
          icon="pi pi-check"
          size="small"
          onClick={handleApply}
          disabled={!hasChanges}
          loading={loading}
          severity="success"
        />
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <>
      <Toast ref={toast} />
      <Dialog
        header={headerElement}
        visible={isOpen}
        onHide={onClose}
        style={{ width: '90vw', maxWidth: '1200px' }}
        maximizable
        modal
        footer={footerContent}
        className="p-dialog-integration-config"
      >
        <div className="mb-4">
          <p className="text-gray-600 mb-3">
            Configure lookback days and SQL queries for each integration check
          </p>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <i className="pi pi-cog text-blue-500"></i>
              <span>CONFIG</span>
            </div>
            <div className="flex items-center space-x-1">
              <i className="pi pi-database text-green-500"></i>
              <span>BIGQUERY</span>
            </div>
            <div className="flex items-center space-x-1">
              <i className="pi pi-cloud text-orange-500"></i>
              <span>API</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" style={{ height: 'calc(70vh - 120px)' }}>
          {/* Left Panel - Checks List */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center space-x-2">
                <i className="pi pi-list"></i>
                <span>Integration Checks</span>
              </h3>
              <Tag
                value={`${localChecks.length} checks`}
                severity="info"
                icon="pi pi-info-circle"
              />
            </div>

            <div className="flex-1 overflow-y-auto pr-2">
              {localChecks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-8">
                  <i className="pi pi-exclamation-triangle text-4xl text-gray-400 mb-4"></i>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No checks available</h3>
                  <p className="text-gray-500">Configure your platform integrations to see available checks.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {localChecks.map((check) => {
                    const isModified = check.customLookBackDays !== check.originalLookBackDays || 
                                    check.customSqlQuery !== check.originalSqlQuery;
                    const isSelected = selectedCheck?.name === check.name;
                    
                    return (
                      <Card
                        key={check.name}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                          isSelected ? 'border-blue-500 shadow-lg' : 'border-gray-200'
                        }`}
                        onClick={() => handleSelectCheck(check)}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2 mb-2">
                                <h4 className="font-semibold text-gray-900 truncate">
                                  {check.name}
                                </h4>
                                <Tag
                                  value={check.check_type}
                                  severity={getCheckTypeColor(check.check_type)}
                                  icon={getCheckTypeIcon(check.check_type)}
                                />
                                {check.priority && (
                                  <Tag
                                    value={`P${check.priority}`}
                                    severity="info"
                                    icon="pi pi-flag"
                                  />
                                )}
                                {isModified && (
                                  <i className="pi pi-circle-fill text-green-500 text-xs animate-pulse" 
                                     title="Modified"></i>
                                )}
                              </div>
                              
                              {check.description && (
                                <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                                  {check.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <label className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                                  <i className="pi pi-calendar"></i>
                                  <span>Days:</span>
                                </label>
                                <InputNumber
                                  value={check.customLookBackDays}
                                  onValueChange={(e) => handleLookBackDaysChange(check.name, e.value)}
                                  min={1}
                                  max={7}
                                  size="small"
                                  disabled={check.check_type === 'CONFIG'}
                                  className="w-20"
                                  showButtons
                                  buttonLayout="horizontal"
                                />
                              </div>

                              {check.check_type === 'BIGQUERY' && (
                                <Button
                                  label="Edit SQL"
                                  icon="pi pi-code"
                                  outlined
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSelectCheck(check);
                                  }}
                                  severity="info"
                                  className="text-xs"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - SQL Editor */}
          <div className="flex flex-col border-l border-gray-200 pl-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center space-x-2">
                <i className="pi pi-code"></i>
                <span>SQL Editor</span>
              </h3>
              {selectedCheck && (
                <Tag
                  value={selectedCheck.name}
                  severity="info"
                  className="max-w-48 truncate"
                  title={selectedCheck.name}
                />
              )}
            </div>

            {selectedCheck && selectedCheck.check_type === 'BIGQUERY' ? (
              <div className="flex-1 flex flex-col space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-1">
                    <i className="pi pi-database"></i>
                    <span>SQL Query</span>
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    Edit the SQL query for this BigQuery check
                  </p>
                </div>

                <div className="flex-1 relative">
                  <InputTextarea
                    value={selectedCheck.customSqlQuery}
                    onChange={(e) => handleSqlChange(selectedCheck.name, e.target.value)}
                    className="w-full h-full font-mono text-sm resize-none"
                    placeholder="SELECT * FROM your_table WHERE..."
                    autoResize={false}
                    style={{ minHeight: '300px' }}
                  />
                  
                  <div className="absolute bottom-2 right-2 bg-white px-2 py-1 rounded text-xs text-gray-500 border border-gray-200">
                    {selectedCheck.customSqlQuery.length} chars
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button
                      label="Format"
                      icon="pi pi-align-left"
                      outlined
                      size="small"
                      onClick={() => {
                        const formatted = formatSql(selectedCheck.customSqlQuery);
                        handleSqlChange(selectedCheck.name, formatted);
                      }}
                      severity="secondary"
                    />
                    <Button
                      label="Copy"
                      icon="pi pi-copy"
                      outlined
                      size="small"
                      onClick={() => copyToClipboard(selectedCheck.customSqlQuery)}
                      severity="secondary"
                    />
                  </div>

                  {selectedCheck.customSqlQuery !== selectedCheck.originalSqlQuery && (
                    <div className="flex items-center space-x-1 text-orange-600">
                      <i className="pi pi-circle-fill text-xs animate-pulse"></i>
                      <span className="text-xs">Modified</span>
                    </div>
                  )}
                </div>
              </div>
            ) : selectedCheck && selectedCheck.check_type !== 'BIGQUERY' ? (
              <div className="flex-1 flex items-center justify-center text-center">
                <div>
                  <i className="pi pi-info-circle text-4xl text-blue-400 mb-4"></i>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No SQL Editor Available</h3>
                  <p className="text-gray-500">SQL editing is only available for BigQuery checks.</p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center">
                <div>
                  <i className="pi pi-code text-4xl text-gray-400 mb-4"></i>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a BigQuery Check</h3>
                  <p className="text-gray-500">Click on a BigQuery check to view and modify its SQL query.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Dialog>
    </>
  );
};

IntegrationConfig.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onApply: PropTypes.func.isRequired,
  checks: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    check_type: PropTypes.oneOf(['CONFIG', 'BIGQUERY', 'API']).isRequired,
    look_back_days: PropTypes.number,
    sql_query: PropTypes.string,
    priority: PropTypes.number,
    is_active: PropTypes.bool,
  })),
};

export default IntegrationConfig;
