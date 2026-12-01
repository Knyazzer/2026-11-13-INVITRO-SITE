export function drawnTicketIds(value:string):number[] {
 const match=value.trim().match(/^(\d{1,2})\s*[-–—]\s*(\d{3})$|^(\d{2})(\d{3})$/);
 const group=Number(match?.[1]??match?.[3]);
 if(!match||group<1)return [];
 const [a,b,c]=match[2]??match[4];
 return [...new Set([a+b+c,a+c+b,b+a+c,b+c+a,c+a+b,c+b+a])]
  .map(digits=>(group-1)*1000+Number(digits)+1);
}
