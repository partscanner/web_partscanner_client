import { describe, it, expect } from 'vitest';
import { searchReducer, initialState } from '../searchReducer';

describe('searchReducer - partQuery type safety', () => {
  it('should handle string partQuery values correctly', () => {
    const action = { type: 'SET_PART_QUERY' as const, value: 'brake pads' };
    const newState = searchReducer(initialState, action);
    expect(newState.partQuery).toBe('brake pads');
  });

  it('should coerce non-string partQuery to empty string', () => {
    // Test with function (the original bug scenario)
    const actionWithFunction = { 
      type: 'SET_PART_QUERY' as const, 
      value: (() => 'test') as any 
    };
    const stateAfterFunction = searchReducer(initialState, actionWithFunction);
    expect(stateAfterFunction.partQuery).toBe('');
    expect(typeof stateAfterFunction.partQuery).toBe('string');

    // Test with number
    const actionWithNumber = { 
      type: 'SET_PART_QUERY' as const, 
      value: 123 as any 
    };
    const stateAfterNumber = searchReducer(initialState, actionWithNumber);
    expect(stateAfterNumber.partQuery).toBe('');

    // Test with null
    const actionWithNull = { 
      type: 'SET_PART_QUERY' as const, 
      value: null as any 
    };
    const stateAfterNull = searchReducer(initialState, actionWithNull);
    expect(stateAfterNull.partQuery).toBe('');

    // Test with undefined
    const actionWithUndefined = { 
      type: 'SET_PART_QUERY' as const, 
      value: undefined as any 
    };
    const stateAfterUndefined = searchReducer(initialState, actionWithUndefined);
    expect(stateAfterUndefined.partQuery).toBe('');

    // Test with object
    const actionWithObject = { 
      type: 'SET_PART_QUERY' as const, 
      value: { name: 'test' } as any 
    };
    const stateAfterObject = searchReducer(initialState, actionWithObject);
    expect(stateAfterObject.partQuery).toBe('');
  });

  it('should not crash when calling .trim() on partQuery after coercion', () => {
    const actionWithFunction = { 
      type: 'SET_PART_QUERY' as const, 
      value: (() => 'test') as any 
    };
    const newState = searchReducer(initialState, actionWithFunction);
    
    // This should not throw "partQuery.trim is not a function"
    expect(() => {
      const trimmed = newState.partQuery.trim();
      expect(trimmed).toBe('');
    }).not.toThrow();
  });

  it('should handle empty string partQuery', () => {
    const action = { type: 'SET_PART_QUERY' as const, value: '' };
    const newState = searchReducer(initialState, action);
    expect(newState.partQuery).toBe('');
    expect(newState.partQuery.trim()).toBe('');
  });

  it('should preserve whitespace in valid string partQuery', () => {
    const action = { type: 'SET_PART_QUERY' as const, value: '  brake pads  ' };
    const newState = searchReducer(initialState, action);
    expect(newState.partQuery).toBe('  brake pads  ');
    expect(newState.partQuery.trim()).toBe('brake pads');
  });
});

