'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { TaiwanPostalCode } from '@/types/customers';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AddressSelectorProps {
  prefix: string; // 'company', 'delivery', 'invoice'
  values: {
    city?: string;
    district?: string;
    zip_code?: string;
    address?: string;
  };
  onChange: (field: string, value: string) => void;
  errors?: Record<string, string>;
}

export default function AddressSelector({ prefix, values, onChange, errors }: AddressSelectorProps) {
  const [postalCodes, setPostalCodes] = useState<TaiwanPostalCode[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);

  useEffect(() => {
    fetchPostalCodes();
  }, []);

  useEffect(() => {
    if (values.city) {
      const cityDistricts = postalCodes
        .filter((pc) => pc.city === values.city)
        .map((pc) => pc.district);
      setDistricts([...new Set(cityDistricts)]);
    } else {
      setDistricts([]);
    }
  }, [values.city, postalCodes]);

  useEffect(() => {
    if (values.city && values.district) {
      const postal = postalCodes.find(
        (pc) => pc.city === values.city && pc.district === values.district
      );
      if (postal && postal.zip_code !== values.zip_code) {
        onChange(`${prefix}_zip_code`, postal.zip_code);
      }
    }
  }, [values.city, values.district, postalCodes]);

  const fetchPostalCodes = async () => {
    try {
      const { data, error } = await supabase
        .from('taiwan_postal_codes')
        .select('*')
        .order('city')
        .order('district');

      if (error) throw error;
      setPostalCodes(data || []);
      
      // 提取唯一的城市列表
      const uniqueCities = [...new Set(data?.map((pc) => pc.city) || [])];
      setCities(uniqueCities);
    } catch (error) {
      console.error('載入郵遞區號資料失敗:', error);
    }
  };

  const handleCityChange = (city: string) => {
    onChange(`${prefix}_city`, city);
    onChange(`${prefix}_district`, '');
    onChange(`${prefix}_zip_code`, '');
  };

  const handleDistrictChange = (district: string) => {
    onChange(`${prefix}_district`, district);
  };

  const labels: Record<string, string> = {
    company: '公司',
    delivery: '送貨',
    invoice: '發票',
  };

  const label = labels[prefix] || prefix;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor={`${prefix}_city`}>{label}縣市</Label>
          <Select
            value={values.city || ''}
            onValueChange={handleCityChange}
          >
            <SelectTrigger id={`${prefix}_city`}>
              <SelectValue placeholder="選擇縣市" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors?.[`${prefix}_city`] && (
            <p className="text-sm text-red-500 mt-1">{errors[`${prefix}_city`]}</p>
          )}
        </div>

        <div>
          <Label htmlFor={`${prefix}_district`}>{label}區域</Label>
          <Select
            value={values.district || ''}
            onValueChange={handleDistrictChange}
            disabled={!values.city}
          >
            <SelectTrigger id={`${prefix}_district`}>
              <SelectValue placeholder="選擇區域" />
            </SelectTrigger>
            <SelectContent>
              {districts.map((district) => (
                <SelectItem key={district} value={district}>
                  {district}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors?.[`${prefix}_district`] && (
            <p className="text-sm text-red-500 mt-1">{errors[`${prefix}_district`]}</p>
          )}
        </div>

        <div>
          <Label htmlFor={`${prefix}_zip_code`}>{label}郵遞區號</Label>
          <Input
            id={`${prefix}_zip_code`}
            value={values.zip_code || ''}
            readOnly
            placeholder="自動填入"
            className="bg-gray-50"
          />
          {errors?.[`${prefix}_zip_code`] && (
            <p className="text-sm text-red-500 mt-1">{errors[`${prefix}_zip_code`]}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor={`${prefix}_address`}>{label}地址</Label>
        <Input
          id={`${prefix}_address`}
          value={values.address || ''}
          onChange={(e) => onChange(`${prefix}_address`, e.target.value)}
          placeholder={`請輸入${label}地址`}
        />
        {errors?.[`${prefix}_address`] && (
          <p className="text-sm text-red-500 mt-1">{errors[`${prefix}_address`]}</p>
        )}
      </div>
    </div>
  );
}
