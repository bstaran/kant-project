/**
 * vitest 테스트 설정 (테스트 전용 새 파일, 기존 설정은 건드리지 않음)
 *
 * - "@/..." 경로 별칭을 tsconfig 와 똑같이 프로젝트 루트로 맞춥니다.
 * - DB 테스트가 같은 테스트 DB 를 쓰므로 파일을 하나씩 순서대로 실행합니다.
 */
import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // NOTE: DB 테스트가 같은 테스트 DB를 공유하므로 파일을 순서대로 실행합니다.
    fileParallelism: false,
  },
});
