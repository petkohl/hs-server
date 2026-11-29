function emptyStringToNull<T extends Record<string, any>>(obj: T): T {
  const transformedObj = {} as T;

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key];

      if (value === '') {
        transformedObj[key] = null as any;
      } else if (value && typeof value === 'object' && !Array.isArray(value)) {
        transformedObj[key] = emptyStringToNull(value);
      } else {
        transformedObj[key] = value;
      }
    }
  }

  return transformedObj;
}

export default emptyStringToNull;
