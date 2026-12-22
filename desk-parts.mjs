export const interviewParts=parts=>['hirevue','general','technical'].map(key=>parts.find(p=>p.key===key)).filter(Boolean);
