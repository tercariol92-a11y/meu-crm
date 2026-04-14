import { useState, useEffect } from 'react';
import { ConfiguracaoEmpresa } from '../types';
import { databaseService } from '../services/databaseService';

export function useCompanyConfig() {
  const [companyConfig, setCompanyConfig] = useState<ConfiguracaoEmpresa | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchConfig = async (retries = 2) => {
      try {
        const config = await databaseService.getConfiguracaoEmpresa();
        if (mounted) {
          setCompanyConfig(config);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching company config:', error);
        if (retries > 0 && mounted) {
          // Wait 1s and retry
          setTimeout(() => fetchConfig(retries - 1), 1000);
        } else if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchConfig();
    return () => { mounted = false; };
  }, []);

  return { companyConfig, loading };
}
