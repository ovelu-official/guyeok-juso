# 구역 주소록

교회 구역 주소록 웹앱(PWA). 주소록은 각 휴대폰(IndexedDB)에만 저장됩니다.
공유할 때만 비밀번호(AES-GCM, PBKDF2-SHA256)로 잠근 파일을 `shared/`에 올립니다.
`shared/index.json`에는 주소록 제목·인원수와 휴대폰 번호의 해시만 들어갑니다.
