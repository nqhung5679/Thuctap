import { describe, it, expect } from 'vitest';
import { getIconComponent } from '@/features/roadmap/utils/iconMapper';
import {
  FaHtml5,
  FaReact,
  FaNodeJs,
  FaPython,
  FaDatabase,
} from 'react-icons/fa';
import {
  SiRuby,
  SiGo,
  SiMongodb,
} from 'react-icons/si';

describe('iconMapper - Unit Tests', () => {
  describe('getIconComponent', () => {
    it('should return icon component for valid icon name', () => {
      const result = getIconComponent('react');
      expect(result).toBeDefined();
      expect(result).toBe(FaReact);
    });

    it('should return icon component for HTML5', () => {
      const result = getIconComponent('html5');
      expect(result).toBeDefined();
      expect(result).toBe(FaHtml5);
    });

    it('should return icon component for HTML alias', () => {
      const result = getIconComponent('html');
      expect(result).toBeDefined();
      expect(result).toBe(FaHtml5);
    });

    it('should return icon component for Node.js', () => {
      const result = getIconComponent('nodejs');
      expect(result).toBeDefined();
      expect(result).toBe(FaNodeJs);
    });

    it('should return icon component for Node alias', () => {
      const result = getIconComponent('node');
      expect(result).toBeDefined();
      expect(result).toBe(FaNodeJs);
    });

    it('should return icon component for Python', () => {
      const result = getIconComponent('python');
      expect(result).toBeDefined();
      expect(result).toBe(FaPython);
    });

    it('should return icon component for Ruby', () => {
      const result = getIconComponent('ruby');
      expect(result).toBeDefined();
      expect(result).toBe(SiRuby);
    });

    it('should return icon component for Go', () => {
      const result = getIconComponent('go');
      expect(result).toBeDefined();
      expect(result).toBe(SiGo);
    });

    it('should return icon component for MongoDB', () => {
      const result = getIconComponent('mongodb');
      expect(result).toBeDefined();
      expect(result).toBe(SiMongodb);
    });

    it('should return icon component for MongoDB alias (mongo)', () => {
      const result = getIconComponent('mongo');
      expect(result).toBeDefined();
      expect(result).toBe(SiMongodb);
    });

    it('should return icon component for database', () => {
      const result = getIconComponent('database');
      expect(result).toBeDefined();
      expect(result).toBe(FaDatabase);
    });

    it('should return icon component for database alias (db)', () => {
      const result = getIconComponent('db');
      expect(result).toBeDefined();
      expect(result).toBe(FaDatabase);
    });

    it('should handle case-insensitive matching', () => {
      const upperCase = getIconComponent('REACT');
      const lowerCase = getIconComponent('react');
      const mixedCase = getIconComponent('ReAcT');

      expect(upperCase).toBeDefined();
      expect(lowerCase).toBeDefined();
      expect(mixedCase).toBeDefined();
      expect(upperCase).toBe(lowerCase);
      expect(lowerCase).toBe(mixedCase);
    });

    it('should return null for undefined icon name', () => {
      const result = getIconComponent(undefined);
      expect(result).toBeNull();
    });

    it('should return null for null icon name', () => {
      const result = getIconComponent(null as any);
      expect(result).toBeNull();
    });

    it('should return null for empty string', () => {
      const result = getIconComponent('');
      expect(result).toBeNull();
    });

    it('should return null for unknown icon name', () => {
      const result = getIconComponent('unknown-icon-name-12345');
      expect(result).toBeNull();
    });

    it('should return null for whitespace-only string', () => {
      const result = getIconComponent('   ');
      expect(result).toBeNull();
    });

    it('should handle aliases correctly', () => {
      const vue1 = getIconComponent('vue');
      const vue2 = getIconComponent('vuejs');
      expect(vue1).toBeDefined();
      expect(vue2).toBeDefined();
      expect(vue1).toBe(vue2);

      const css1 = getIconComponent('css3');
      const css2 = getIconComponent('css');
      expect(css1).toBeDefined();
      expect(css2).toBeDefined();
      expect(css1).toBe(css2);

      const js1 = getIconComponent('javascript');
      const js2 = getIconComponent('js');
      expect(js1).toBeDefined();
      expect(js2).toBeDefined();
      expect(js1).toBe(js2);
    });

    it('should handle special characters in icon name', () => {
      const result = getIconComponent('react@#$%');
      expect(result).toBeNull();
    });

    it('should handle numeric icon names', () => {
      const result = getIconComponent('123');
      expect(result).toBeNull();
    });
  });
});

