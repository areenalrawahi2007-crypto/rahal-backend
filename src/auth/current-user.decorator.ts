import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// يسحب payload الرمز (JWT) اللي حطّه JwtStrategy.validate() على request.user
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
