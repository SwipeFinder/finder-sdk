export const updateCssVariableProperty = (property: string, value: any, unit: string = ''): void => {
    if (value !== undefined) {
      document.documentElement.style.setProperty(property, value + unit);
    } else {
      document.documentElement.style.removeProperty(property);
    }
  }

export const removeCssVariableProperty = (property: string): void => {
    document.documentElement.style.removeProperty(property);
  }