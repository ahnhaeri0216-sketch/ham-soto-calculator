
// 햄소토 계산기 — 터치 친화적 공학 계산기
// 기능: 기본 사칙연산, 괄호, 지수(^), 퍼센트, 팩토리얼, 1/x, 제곱, 제곱근, 절댓값, 
// 삼각함수/역삼각함수/하이퍼볼릭 (deg/rad 토글), 로그/자연로그, e^x, π, e, Ans, DEL, AC

(function(){
  const hamsterBtn = document.querySelector('.hamster-btn');
  const calc = document.querySelector('.calc');
  const exprEl = document.querySelector('.expr');
  const resultEl = document.querySelector('.result');
  const modeToggle = document.getElementById('modeToggle');

  let expr = "";
  let ans = 0;
  let radMode = true; // true: rad, false: deg

  hamsterBtn.addEventListener('click', () => {
    calc.classList.add('show');
    document.querySelector('.hamster-wrap').style.display = 'none';
  });

  modeToggle.addEventListener('click', () => {
    radMode = !radMode;
    modeToggle.textContent = radMode ? 'RAD' : 'DEG';
  });

  function update() {
    exprEl.textContent = expr || "0";
  }

  function append(val) {
    expr += val;
    update();
  }

  function del() {
    expr = expr.slice(0, -1);
    update();
  }

  function clearAll() {
    expr = "";
    resultEl.textContent = "0";
    update();
  }

  function factorial(n){
    if(n < 0) return NaN;
    if(n === 0) return 1;
    let r = 1;
    for (let i=1;i<=Math.floor(n);i++) r *= i;
    return r;
  }

  // 안전하지 않은 eval 대신 수학용 변환 + Function 사용 (오프라인 전용)
  function toJS(e){
    // 공백 제거
    e = e.replace(/\s+/g, "");

    // Ans
    e = e.replace(/\bAns\b/gi, `(${ans})`);

    // 상수
    e = e.replace(/π|pi\b/gi, 'Math.PI');
    // 독립된 e 상수 (변수명 내 e 제외)
    e = e.replace(/\be\b/g, 'Math.E');

    // ^ -> **
    e = e.replace(/\^/g, '**');

    // 함숫값: sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, log(10), ln, sqrt, abs, exp
    // 먼저 deg<->rad 처리 래퍼
    const trigWrap = (fn, inner) => radMode ? `Math.${fn}(${inner})` : `Math.${fn}((${inner})*Math.PI/180)`;
    const atrigWrap = (fn, inner) => radMode ? `Math.${fn}(${inner})` : `(Math.${fn}(${inner})*180/Math.PI)`;

    // 고정 패턴 치환
    e = e.replace(/ln\(/gi, 'Math.log(');
    e = e.replace(/log\(/gi, 'Math.log10(');
    e = e.replace(/sqrt\(/gi, 'Math.sqrt(');
    e = e.replace(/abs\(/gi, 'Math.abs(');
    e = e.replace(/exp\(/gi, 'Math.exp(');

    // 삼각함수 (정방향)
    e = e.replace(/sin\(/gi, '__SIN__(');
    e = e.replace(/cos\(/gi, '__COS__(');
    e = e.replace(/tan\(/gi, '__TAN__(');
    // 역삼각함수
    e = e.replace(/asin\(/gi, '__ASIN__(');
    e = e.replace(/acos\(/gi, '__ACOS__(');
    e = e.replace(/atan\(/gi, '__ATAN__(');
    // 하이퍼볼릭
    e = e.replace(/sinh\(/gi, 'Math.sinh(');
    e = e.replace(/cosh\(/gi, 'Math.cosh(');
    e = e.replace(/tanh\(/gi, 'Math.tanh(');

    // 팩토리얼: n!
    e = e.replace(/(\d+(\.\d+)?|\))!/g, (m)=>{
      // 변환: x! -> __FACT__(x)
      // 숫자 또는 닫는괄호 뒤의 ! 처리
      if(m.endsWith(')!')){
        // 괄호에 대한 균형 탐색
        let s = e;
        // 이 정규치환 컨텍스트에서는 복잡하므로 간단히 )! -> )__FACT__ 로 치환 후 후처리
      }
      return m.replace(/!$/, '__FACT__');
    });

    // 1/x 버튼용: inv( ... )
    e = e.replace(/inv\(/gi, '__INV__(');

    // % 기호: x% -> (x/100)
    e = e.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

    // 암시적 곱셈 처리를 조금 보완: )(
    e = e.replace(/\)\(/g, ')*(');

    // 최종 대체 (함수 래핑)
    e = e.replace(/__SIN__\(/g, 'TRIG.sin(');
    e = e.replace(/__COS__\(/g, 'TRIG.cos(');
    e = e.replace(/__TAN__\(/g, 'TRIG.tan(');
    e = e.replace(/__ASIN__\(/g, 'TRIG.asin(');
    e = e.replace(/__ACOS__\(/g, 'TRIG.acos(');
    e = e.replace(/__ATAN__\(/g, 'TRIG.atan(');
    e = e.replace(/__INV__\(/g, 'INV(');

    // 팩토리얼 후처리: __FACT__ 토큰을 좌항에 적용
    // 예: (3+2)__FACT__ -> FACT(3+2)
    e = e.replace(/([^\s]+)__FACT__/g, 'FACT($1)');

    return e;
  }

  const TRIG = {
    sin: (x)=> radMode ? Math.sin(x) : Math.sin(x*Math.PI/180),
    cos: (x)=> radMode ? Math.cos(x) : Math.cos(x*Math.PI/180),
    tan: (x)=> radMode ? Math.tan(x) : Math.tan(x*Math.PI/180),
    asin: (x)=> radMode ? Math.asin(x) : (Math.asin(x)*180/Math.PI),
    acos: (x)=> radMode ? Math.acos(x) : (Math.acos(x)*180/Math.PI),
    atan: (x)=> radMode ? Math.atan(x) : (Math.atan(x)*180/Math.PI),
  };
  const FACT = (x)=> factorial(Number(x));
  const INV = (x)=> 1/Number(x);

  function evaluate() {
    if(!expr) { resultEl.textContent = "0"; return; }
    let js = toJS(expr);
    try{
      // eslint-disable-next-line no-new-func
      let val = Function('TRIG','FACT','INV',`"use strict"; return (${js});`)(TRIG, FACT, INV);
      if (!isFinite(val)) throw new Error("Math error");
      ans = val;
      resultEl.textContent = String(val);
    }catch(err){
      resultEl.textContent = "Error";
    }
  }

  // 키 패드 이벤트
  document.querySelectorAll('.key').forEach(k => {
    k.addEventListener('click', () => {
      const v = k.dataset.v;
      if (!v) return;
      switch(v){
        case 'AC': clearAll(); break;
        case 'DEL': del(); break;
        case '=': evaluate(); break;
        case 'Ans': append('Ans'); break;
        default: append(v);
      }
    }, {passive:true});
  });

  // 키보드 입력 (데스크탑 용)
  window.addEventListener('keydown', (e)=>{
    const m = {
      'Enter':'=',
      'Backspace':'DEL',
      'Delete':'AC'
    };
    if(m[e.key]){
      document.querySelector(`.key[data-v="${m[e.key]}"]`)?.click();
      e.preventDefault();
      return;
    }
    const allowed = '0123456789.+-*/^()';
    if(allowed.includes(e.key)){
      append(e.key);
    }
  });

  // 초기 표시
  modeToggle.textContent = radMode ? 'RAD' : 'DEG';
  update();

  // PWA: service worker 등록
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js');
    });
  }
})();
