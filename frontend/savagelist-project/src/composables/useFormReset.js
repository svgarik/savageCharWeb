const useFormReset = () => {
  
    const resetFields = (formData) => {
  
      for (const key in formData) {
        if (Array.isArray(formData[key])) {
          formData[key] = []; // Сбрасываем эффекты в пустой массив
        } else if (typeof formData[key] === 'number') {
          formData[key] = 0;  // Сбрасываем цену и вес в ноль
        } else {
          formData[key] = ''; // Остальное (строки) — в пустую строку
        }
      }
      console.log('Форма очищена:');
    };
  
    return { resetFields };
  };

export default useFormReset;