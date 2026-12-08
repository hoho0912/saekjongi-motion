// 겹침 검사 확인용: 일부러 뚫리게 놓은 조각 4쌍과 뚫리지 않게 띄워 놓은 2쌍. 영상으로 쓰지 않는다.
import { V, X, Y, Z, frame, hinge, flat, rect } from '/engine/pm.js';
export default {
  title: '겹침 검사 확인', duration: 0.2,
  build(S) {
    // 1쌍: 서 있는 판 2장이 직각으로 엇갈린다(십자)
    S.piece({ name: 'crossA', pts: rect(40, 40), color: '#e71b24' }).set(frame(V(-120, 0.05, 0), X, Y));
    S.piece({ name: 'crossB', pts: rect(40, 40), color: '#ffffff' }).set(frame(V(-100, 0.05, 20), V(0, 0, -1), Y));
    // 2쌍: 누운 판 위로 12도 기운 판이 비스듬히 지나간다
    S.piece({ name: 'slantA', pts: rect(50, 40), color: '#ffffff' }).set(flat(-40, 3, 20));
    S.piece({ name: 'slantB', pts: rect(50, 40), color: '#e71b24' }).set(hinge(V(-45, 0.05, 20), V(1, 0, 0), 12).multiply(new S.THREE.Matrix4().makeTranslation(-40, 0, 0)));
    // 3쌍: 판을 0.5mm 파고든 조각
    S.piece({ name: 'sunk', pts: rect(30, 30), color: '#e71b24' }).set(flat(60, -0.5, 60));
    // 4쌍(뚫리지 않음): 0.15mm 띄워 포갠 판 2장
    S.piece({ name: 'stack0', pts: rect(30, 30), color: '#ffffff' }).set(flat(60, 0.05, -20));
    S.piece({ name: 'stack1', pts: rect(30, 30), color: '#e71b24' }).set(flat(65, 0.05 + 1.2 + 0.15, -25));
    // 5쌍: 글자만 한 가는 조각(폭 1.2mm, 줄 간격 0.5mm)이 판을 0.3mm 파고든다
    S.piece({ name: 'thin_sunk', pts: rect(1.2, 8), t: 0.7, color: '#231f20', step: 0.5 }).set(flat(-100, -0.3, 70));
    // 6쌍(뚫리지 않음): 같은 가는 조각을 판 위 0.05mm에 놓았다
    S.piece({ name: 'thin_ok', pts: rect(1.2, 8), t: 0.7, color: '#231f20', step: 0.5 }).set(flat(-90, 0.05, 70));
    return () => ({});
  },
};
