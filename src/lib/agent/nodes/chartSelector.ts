export async function chartSelector(results: any[]): Promise<any> {
  if (!results || results.length === 0) {
    return null;
  }

  const keys = Object.keys(results[0]);
  
  if (keys.length === 1) {
    return { type: "stat" };
  }

  if (keys.length === 2) {
    const val0 = results[0][keys[0]];
    const val1 = results[0][keys[1]];
    
    const isNum0 = typeof val0 === 'number' || !isNaN(Number(val0));
    const isNum1 = typeof val1 === 'number' || !isNaN(Number(val1));

    if (isNum0 && !isNum1) {
      return { type: "bar", xAxisKey: keys[1], yAxisKey: keys[0] };
    } else if (!isNum0 && isNum1) {
      const isDate = /date|month|year|day/i.test(keys[0]);
      return { type: isDate ? "line" : "bar", xAxisKey: keys[0], yAxisKey: keys[1] };
    }
  }

  return { type: "table" };
}

