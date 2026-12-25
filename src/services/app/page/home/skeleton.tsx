"use client";

/** 홈 첫 화면의 Suspense fallback. 실과 수조가 들어올 자리를 비워 둔다. */
export function HomeSkeleton() {
  return (
    <main className="shop-home" aria-busy="true">
      <div className="qk-stage qk-home-stage">
        <div className="qk-air">
          <div className="qk-tank" />
        </div>
      </div>
    </main>
  );
}
