// src/composables/useConditionTranslator.js
export function useConditionTranslator() {
  // Словарь терминов (дополняй по мере расширения бэкенда)
  const dictionary = {
    "isShocked": "В шоке",
    "toughness": "стойкость",
    "armor": "броня",
    "damage": "урон"
  };

  const getAvailableParameters = () => {
    return dictionary
  }

  const translate = (key) => {
    if (!key) return '';

    const skillMatch = key.match(/^skill\.([^.]+)/i);

    if (skillMatch) {
      const name = skillMatch[1];
      return skillMatch[1];
    }
    return dictionary[key] || key;
  };

  const translateFormula = (formula) => {
    if (!formula) return '';
      let result = String(formula);

      result = result.replace(/skill\.([\wа-яА-ЯёЁ]+)\.[\wа-яА-ЯёЁ]+/gi, (match, skillName) => {
        return skillName;
      });

      const keys = Object.keys(dictionary);
      keys.forEach(key => {
        if (key.startsWith('skill.')) return;

        const safeKey = key.replace(/\./g, '\\.');
        const regex = new RegExp(`\\b${safeKey}\\b`, 'gi'); 
        result = result.replace(regex, dictionary[key]);
      });

      return result;
  };

  const formatCondition = (cond) => {
    const p = translate(cond.parameter);
    const v = translateFormula(cond.value);
    
    return `${p} ${cond.operand} ${v}`;
  };

  return { translate, formatCondition, getAvailableParameters };
}

export default useConditionTranslator;