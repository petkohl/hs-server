import { User } from 'database/models/user';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import ErrorResponse from 'utils/errorResponse';

passport.serializeUser((user: any, done: (err: any, id?: number) => void) => {
  done(null, user.user_id);
});

passport.deserializeUser(
  async (user_id: number, done: (err: any, user?: User) => void) => {
    try {
      const user = await User.scope('getMe').findByPk(user_id);
      return done(null, user);
    } catch (error) {
      console.log(error);
      return done(error);
    }
  }
);

const localStrategy = new LocalStrategy(
  {
    usernameField: 'email',
    passwordField: 'password',
    session: true,
  },
  async (
    email: string,
    password: string,
    done: (err: any, user?: any, options?: any) => void
  ) => {
    try {
      const user = await User.scope('login').findOne({
        where: { email },
      });

      if (!user) {
        return done(
          new ErrorResponse('Invalid credentials', 401, 'invalid_credentials'),
          false
        );
      }

      console.log(user.toJSON());

      user.comparePassword(password, (err: Error | null, isMatch: boolean) => {
        if (err) {
          return done(new ErrorResponse(err.message));
        }
        if (isMatch) {
          return done(null, user);
        } else {
          return done(
            new ErrorResponse(
              'Invalid credentials',
              401,
              'invalid_credentials'
            ),
            false
          );
        }
      });
    } catch (error) {
      return done(new ErrorResponse(error.message));
    }
  }
);

passport.use(localStrategy);

export default passport;
