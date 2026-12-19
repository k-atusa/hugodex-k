/* Zero-dependency single-pass syntax highlighter outputting Chroma classes */
(function (global) {
  'use strict';

  function esc(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function wrap(cls, text) {
    return cls ? '<span class="' + cls + '">' + esc(text) + '</span>' : esc(text);
  }

  var LANG_SETS = {
    py: {
      keywords: /^(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|match|case|type)$/,
      constants: /^(?:True|False|None)$/,
      builtins: /^(?:abs|all|any|bool|bytes|dict|enumerate|filter|float|frozenset|getattr|hasattr|id|input|int|isinstance|issubclass|iter|len|list|map|max|min|next|object|open|ord|chr|print|range|repr|reversed|round|set|setattr|slice|sorted|str|sum|super|tuple|type|zip|Exception|ValueError|TypeError|KeyError|IndexError|RuntimeError)$/
    },
    js: {
      keywords: /^(?:async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|of|private|protected|public|readonly|return|set|static|super|switch|this|throw|try|type|typeof|var|void|while|with|yield|as|satisfies|declare|namespace|abstract)$/,
      constants: /^(?:true|false|null|undefined|NaN|Infinity)$/,
      builtins: /^(?:Array|Boolean|Date|Error|Function|JSON|Map|Math|Number|Object|Promise|RegExp|Set|String|Symbol|console|window|document|fetch|setTimeout|setInterval|clearTimeout|clearInterval|parseInt|parseFloat|isNaN|URL|URLSearchParams|HTMLElement|Event|number|string|boolean|any|unknown|never|void)$/
    },
    go: {
      keywords: /^(?:break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go|goto|if|import|interface|map|package|range|return|select|struct|switch|type|var)$/,
      constants: /^(?:true|false|nil|iota)$/,
      builtins: /^(?:bool|byte|complex64|complex128|error|float32|float64|int|int8|int16|int32|int64|rune|string|uint|uint8|uint16|uint32|uint64|uintptr|any|comparable|append|cap|clear|close|copy|delete|len|make|max|min|new|panic|print|println|recover)$/
    },
    rust: {
      keywords: /^(?:as|async|await|break|const|continue|crate|dyn|else|enum|extern|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|type|unsafe|use|where|while)$/,
      constants: /^(?:true|false|None|Some|Ok|Err)$/,
      builtins: /^(?:bool|char|str|u8|u16|u32|u64|u128|usize|i8|i16|i32|i64|i128|isize|f32|f64|String|Vec|Option|Result|Box|Rc|Arc|HashMap|HashSet|println|format|vec|panic)$/
    },
    cfamily: {
      keywords: /^(?:auto|break|case|catch|class|const|constexpr|continue|default|delete|do|else|enum|explicit|extern|final|finally|for|friend|goto|if|implements|import|inline|interface|namespace|new|noexcept|operator|override|package|private|protected|public|return|sizeof|static|struct|switch|template|this|throw|throws|try|typedef|typename|union|using|virtual|void|volatile|while|async|await|var|let|func|guard|defer|extension|protocol|val|fun|object|when|data|sealed)$/,
      constants: /^(?:true|false|null|nullptr|NULL|nil|None)$/,
      builtins: /^(?:bool|byte|char|double|float|int|long|short|signed|unsigned|size_t|uint8_t|uint16_t|uint32_t|uint64_t|int8_t|int16_t|int32_t|int64_t|std|string|vector|map|printf|scanf|malloc|free|System|String|List|Map|Set|Int|Double|Float|Boolean)$/
    },
    sh: {
      keywords: /^(?:if|then|elif|else|fi|for|while|until|do|done|case|esac|in|function|select|return|exit|export|local|readonly|unset|source|set|shift|trap|echo|cd|ls|cp|mv|rm|mkdir|cat|grep|sed|awk|find|git|python|python3|hugo|npm|pnpm|curl|chmod|chown|sudo|docker|kubectl|pip)$/,
      constants: /^(?:true|false)$/,
      builtins: /^(?:test|read|printf|pwd|env|which|head|tail|sort|uniq|wc|xargs|tar|zip|unzip)$/
    },
    sql: {
      keywords: /^(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|INDEX|VIEW|DATABASE|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|ON|AS|AND|OR|NOT|IN|IS|NULL|LIKE|BETWEEN|EXISTS|GROUP|BY|HAVING|ORDER|ASC|DESC|LIMIT|OFFSET|DISTINCT|UNION|ALL|CASE|WHEN|THEN|ELSE|END|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|DEFAULT|CONSTRAINT|TRANSACTION|BEGIN|COMMIT|ROLLBACK|WITH|RETURNING|EXPLAIN|ANALYZE)$/i,
      constants: /^(?:TRUE|FALSE|NULL)$/i,
      builtins: /^(?:COUNT|SUM|AVG|MIN|MAX|COALESCE|IFNULL|CAST|CONCAT|LENGTH|LOWER|UPPER|NOW|DATE|INT|INTEGER|BIGINT|TEXT|VARCHAR|BOOLEAN|BOOL|FLOAT|DOUBLE|DECIMAL|TIMESTAMP|JSON|JSONB|UUID)$/i
    }
  };

  function normalizeLang(raw) {
    var l = (raw || '').toLowerCase().trim();
    if (l === 'py' || l === 'python' || l === 'python3') return 'py';
    if (l === 'js' || l === 'javascript' || l === 'mjs' || l === 'cjs' || l === 'ts' || l === 'typescript' || l === 'jsx' || l === 'tsx') return 'js';
    if (l === 'go' || l === 'golang') return 'go';
    if (l === 'rs' || l === 'rust') return 'rust';
    if (['c', 'cpp', 'cc', 'cxx', 'h', 'hpp', 'java', 'cs', 'csharp', 'kt', 'kotlin', 'swift'].indexOf(l) !== -1) return 'cfamily';
    if (['sh', 'bash', 'zsh', 'shell', 'console', 'powershell', 'ps1'].indexOf(l) !== -1) return 'sh';
    if (l === 'sql' || l === 'postgres' || l === 'postgresql' || l === 'mysql' || l === 'sqlite') return 'sql';
    if (l === 'html' || l === 'htm' || l === 'xml' || l === 'svg') return 'html';
    if (l === 'css' || l === 'scss' || l === 'less') return 'css';
    if (l === 'json' || l === 'jsonc') return 'json';
    if (l === 'yaml' || l === 'yml' || l === 'toml' || l === 'ini') return 'yaml';
    if (l === 'diff' || l === 'patch') return 'diff';
    return 'text';
  }

  function highlightDiff(code) {
    return code.split('\n').map(function (line) {
      if (line.indexOf('+++') === 0 || line.indexOf('---') === 0 || line.indexOf('@@') === 0) {
        return wrap('gu', line);
      }
      if (line.indexOf('+') === 0) return wrap('gi', line);
      if (line.indexOf('-') === 0) return wrap('gd', line);
      return esc(line);
    }).join('\n');
  }

  function highlightHtml(code) {
    var re = /(<!--[\s\S]*?-->)|(<\/?[A-Za-z][A-Za-z0-9:-]*)|(\/?>)|([A-Za-z_:][A-Za-z0-9_.:-]*(?=\s*=))|("[^"]*"|'[^']*')/g;
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(code)) !== null) {
      if (m.index > last) out += esc(code.slice(last, m.index));
      if (m[1]) out += wrap('cm', m[1]);
      else if (m[2]) out += wrap('nt', m[2]);
      else if (m[3]) out += wrap('p', m[3]);
      else if (m[4]) out += wrap('na', m[4]);
      else if (m[5]) out += wrap('s', m[5]);
      last = re.lastIndex;
    }
    if (last < code.length) out += esc(code.slice(last));
    return out;
  }

  function highlightCss(code) {
    var re = /(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(--[a-zA-Z0-9-]+)|([@][a-zA-Z-]+)|(#[0-9a-fA-F]{3,8}\b)|(\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?\b)|([a-zA-Z-]+(?=\s*:))/g;
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(code)) !== null) {
      if (m.index > last) out += esc(code.slice(last, m.index));
      if (m[1]) out += wrap('cm', m[1]);
      else if (m[2]) out += wrap('s', m[2]);
      else if (m[3]) out += wrap('nv', m[3]);
      else if (m[4]) out += wrap('k', m[4]);
      else if (m[5]) out += wrap('mh', m[5]);
      else if (m[6]) out += wrap('m', m[6]);
      else if (m[7]) out += wrap('na', m[7]);
      last = re.lastIndex;
    }
    if (last < code.length) out += esc(code.slice(last));
    return out;
  }

  function highlightJson(code) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")(\s*:)?|(\b(?:true|false|null)\b)|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)/g;
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(code)) !== null) {
      if (m.index > last) out += esc(code.slice(last, m.index));
      if (m[1]) out += wrap('c1', m[1]);
      else if (m[2]) out += wrap(m[3] ? 'nt' : 's2', m[2]) + (m[3] ? esc(m[3]) : '');
      else if (m[4]) out += wrap('kc', m[4]);
      else if (m[5]) out += wrap('m', m[5]);
      last = re.lastIndex;
    }
    if (last < code.length) out += esc(code.slice(last));
    return out;
  }

  function highlightYaml(code) {
    return code.split('\n').map(function (line) {
      if (/^\s*#/.test(line)) return wrap('c1', line);
      if (/^\s*---\s*$/.test(line)) return wrap('p', line);
      var m = line.match(/^(\s*(?:-\s+)?)([A-Za-z0-9_.-]+)(\s*:\s*)(.*)$/);
      if (m) {
        var val = m[4];
        var valHtml = '';
        if (/^(?:true|false|null|~)$/i.test(val.trim())) valHtml = wrap('kc', val);
        else if (/^-?\d+(?:\.\d+)?$/.test(val.trim())) valHtml = wrap('m', val);
        else if (/^["'].*["']$/.test(val.trim())) valHtml = wrap('s2', val);
        else valHtml = esc(val);
        return esc(m[1]) + wrap('nt', m[2]) + esc(m[3]) + valHtml;
      }
      var cIdx = line.indexOf(' #');
      if (cIdx !== -1) {
        return esc(line.slice(0, cIdx)) + wrap('c1', line.slice(cIdx));
      }
      return esc(line);
    }).join('\n');
  }

  function highlightGeneric(code, lang) {
    var spec = LANG_SETS[lang];
    var parts = [];
    if (lang === 'py') {
      parts.push('(#[^\\n]*)');
      parts.push('("""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|r?"(?:\\\\.|[^"\\\\\\n])*"|r?\'(?:\\\\.|[^\'\\\\\\n])*\')');
      parts.push('(@[A-Za-z_][A-Za-z0-9_.]*)');
    } else if (lang === 'sh') {
      parts.push('(#[^\\n]*)');
      parts.push('("(?:\\\\.|[^"\\\\])*"|\'[^\']*\')');
      parts.push('(\\$\\{?[A-Za-z_][A-Za-z0-9_]*\\}?)');
    } else if (lang === 'sql') {
      parts.push('(--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)');
      parts.push('(\'(?:\'\'|[^\'])*\'|"(?:\\\\.|[^"\\\\])*")');
    } else {
      parts.push('(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)');
      parts.push('("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)');
      if (lang === 'cfamily' || lang === 'js') {
        parts.push('(@[A-Za-z_][A-Za-z0-9_.]*)');
      }
    }
    parts.push('(\\b0[xX][0-9a-fA-F_]+\\b|\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)');
    parts.push('([A-Za-z_][A-Za-z0-9_]*)');

    var re = new RegExp(parts.join('|'), 'g');
    var hasExtra = (lang === 'py' || lang === 'sh' || lang === 'cfamily' || lang === 'js');
    var out = '';
    var last = 0;
    var m;

    while ((m = re.exec(code)) !== null) {
      if (m.index > last) out += esc(code.slice(last, m.index));
      var comment = m[1];
      var str = m[2];
      var extra = hasExtra ? m[3] : null;
      var num = hasExtra ? m[4] : m[3];
      var word = hasExtra ? m[5] : m[4];

      if (comment) {
        out += wrap('c1', comment);
      } else if (str) {
        out += wrap((lang === 'py' && (str.indexOf('"""') === 0 || str.indexOf("'''") === 0)) ? 'sd' : 's', str);
      } else if (extra) {
        out += wrap(lang === 'sh' ? 'nv' : 'nd', extra);
      } else if (num) {
        out += wrap('m', num);
      } else if (word) {
        if (spec.keywords.test(word)) {
          out += wrap('k', word);
        } else if (spec.constants.test(word)) {
          out += wrap('kc', word);
        } else if (spec.builtins.test(word)) {
          out += wrap('nb', word);
        } else {
          var nextChar = code.charAt(re.lastIndex);
          if (nextChar === '(') out += wrap('nf', word);
          else if (/^[A-Z][A-Za-z0-9]*$/.test(word) && word.length > 1 && /[a-z]/.test(word)) out += wrap('nc', word);
          else out += esc(word);
        }
      }
      last = re.lastIndex;
    }
    if (last < code.length) out += esc(code.slice(last));
    return out;
  }

  function highlight(code, rawLang) {
    var lang = normalizeLang(rawLang);
    if (lang === 'text') return esc(code);
    if (lang === 'diff') return highlightDiff(code);
    if (lang === 'html') return highlightHtml(code);
    if (lang === 'css') return highlightCss(code);
    if (lang === 'json') return highlightJson(code);
    if (lang === 'yaml') return highlightYaml(code);
    return highlightGeneric(code, lang);
  }

  global.HugodexHighlight = {
    highlight: highlight,
    normalizeLang: normalizeLang
  };
})(window);
