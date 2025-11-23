/**
 * 字段值格式化工具
 */

import { FieldType } from '@lark-base-open/js-sdk';
import dayjs from 'dayjs';

/**
 * 根据字段类型格式化显示值
 */
export function formatFieldValue(value: any, fieldType: FieldType): string {
  if (value === null || value === undefined) {
    return '';
  }

  switch (fieldType) {
    case FieldType.Text:
    case FieldType.Barcode:
    case FieldType.Email:
    case FieldType.Phone:
    case FieldType.Url:
      return String(value || '');

    case FieldType.Number:
      return typeof value === 'number' ? value.toString() : String(value || '');

    case FieldType.Currency:
      return typeof value === 'number' ? `¥${value.toFixed(2)}` : String(value || '');

    case FieldType.Progress:
      return typeof value === 'number' ? `${(value * 100).toFixed(2)}%` : String(value || '');

    case FieldType.DateTime:
      if (typeof value === 'number') {
        return dayjs(value).format('YYYY-MM-DD HH:mm:ss');
      }
      return String(value || '');

    case FieldType.SingleSelect:
      return value?.text || value?.name || '';

    case FieldType.MultiSelect:
      if (Array.isArray(value)) {
        return value.map((v: any) => v.text || v.name || '').join(', ');
      }
      return '';

    case FieldType.Checkbox:
      return value ? '✓' : '';

    case FieldType.User:
      if (Array.isArray(value)) {
        return value.map((u: any) => u.name || u.en_name || '').join(', ');
      }
      return value?.name || value?.en_name || '';

    case FieldType.Attachment:
      if (Array.isArray(value)) {
        return `${value.length} 个附件`;
      }
      return value ? '1 个附件' : '';

    default:
      return String(value || '');
  }
}

/**
 * 判断字段类型是否可编辑
 */
export function isFieldEditable(fieldType: FieldType): boolean {
  const nonEditableTypes = [
    FieldType.Formula,
    FieldType.Lookup,
    FieldType.AutoNumber,
    FieldType.CreatedTime,
    FieldType.CreatedUser,
    FieldType.ModifiedTime,
    FieldType.ModifiedUser,
  ];
  
  return !nonEditableTypes.includes(fieldType);
}

/**
 * 获取字段类型的显示名称
 */
export function getFieldTypeName(fieldType: FieldType): string {
  const typeNames: Record<number, string> = {
    [FieldType.Text]: '文本',
    [FieldType.Number]: '数字',
    [FieldType.SingleSelect]: '单选',
    [FieldType.MultiSelect]: '多选',
    [FieldType.DateTime]: '日期时间',
    [FieldType.Checkbox]: '复选框',
    [FieldType.User]: '人员',
    [FieldType.Phone]: '电话',
    [FieldType.Url]: '链接',
    [FieldType.Attachment]: '附件',
    [FieldType.Email]: '邮箱',
    [FieldType.Currency]: '货币',
    [FieldType.Progress]: '进度',
    [FieldType.Barcode]: '条形码',
    [FieldType.Formula]: '公式',
    [FieldType.Lookup]: '查找引用',
    [FieldType.AutoNumber]: '自动编号',
  };
  
  return typeNames[fieldType] || '未知';
}

