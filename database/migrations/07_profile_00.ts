import type { Migration } from 'database/migrate';

export const up: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // create profiles table
      await queryInterface.createSchema('profile', { transaction });
      await queryInterface.createTable(
        { tableName: 'profiles', schema: 'profile' },
        {
          profile_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          user_id: {
            type: DataType.INTEGER,
            references: {
              model: { tableName: 'users', schema: 'public' },
              key: 'user_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          has_profile_pdf: { type: DataType.BOOLEAN, allowNull: false },
          pdf_filename: { type: DataType.STRING },
          pdf_position_preference: {
            type: DataType.ENUM('top', 'bottom'),
            defaultValue: 'top',
          },
          tsvector: { type: DataType.TEXT }, // profiles can be searched in the future
          tsquery: { type: DataType.TEXT }, // default tsquery for job search
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // // add user association
      // await queryInterface.addColumn(
      //   { tableName: 'profiles', schema: 'profile' },
      //   'user_id',
      //   {
      //     type: DataType.INTEGER,
      //     references: {
      //       model: { tableName: 'users', schema: 'public' },
      //       key: 'user_id',
      //     },
      //     onUpdate: 'CASCADE',
      //     onDelete: 'CASCADE',
      //   },
      //   { transaction }
      // );

      // create goals table (1:m)
      await queryInterface.createTable(
        { tableName: 'goals', schema: 'profile' },
        {
          goal_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          profile_id: {
            type: DataType.INTEGER,
            references: {
              model: 'profiles',
              key: 'profile_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          title: DataType.STRING,
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create skills table (n:m)
      await queryInterface.createTable(
        { tableName: 'skills', schema: 'profile' },
        {
          skill_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          title: DataType.STRING,
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create links table (n:m)
      await queryInterface.createTable(
        { tableName: 'links', schema: 'profile' },
        {
          link_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          title: DataType.STRING,
          base_url: DataType.STRING,
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create interests table (n:m)
      await queryInterface.createTable(
        { tableName: 'interests', schema: 'profile' },
        {
          interest_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          title: DataType.STRING,
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create keywords table (n:m)
      await queryInterface.createTable(
        { tableName: 'keywords', schema: 'profile' },
        {
          keyword_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          title: DataType.STRING,
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create languages table (n:m)
      await queryInterface.createTable(
        { tableName: 'languages', schema: 'profile' },
        {
          language_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          iso_code: {
            type: DataType.STRING,
            allowNull: false,
            unique: true,
          },
          title_de: {
            type: DataType.STRING,
            allowNull: false,
          },
          title_en: {
            type: DataType.STRING,
            allowNull: false,
          },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create profiles_socialmedia junction table
      await queryInterface.createTable(
        { tableName: 'profiles_links', schema: 'profile' },
        {
          profile_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            references: {
              model: 'profiles',
              key: 'profile_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          link_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            references: {
              model: 'links',
              key: 'link_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          profile_link_id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: false,
            type: DataType.INTEGER,
          },
          url: { type: DataType.STRING, allowNull: false },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create profiles_skills junction table
      await queryInterface.createTable(
        { tableName: 'profiles_skills', schema: 'profile' },
        {
          profile_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            references: {
              model: 'profiles',
              key: 'profile_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          skill_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            references: {
              model: 'skills',
              key: 'skill_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          profile_skill_id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: false,
            type: DataType.INTEGER,
          },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create profiles_interests junction table
      await queryInterface.createTable(
        { tableName: 'profiles_interests', schema: 'profile' },
        {
          profile_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            references: {
              model: 'profiles',
              key: 'profile_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          interest_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            references: {
              model: 'interests',
              key: 'interest_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          profile_interest_id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: false,
            type: DataType.INTEGER,
          },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create profiles_keywords junction table
      await queryInterface.createTable(
        { tableName: 'profiles_keywords', schema: 'profile' },
        {
          profile_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            references: {
              model: 'profiles',
              key: 'profile_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          keyword_id: {
            type: DataType.INTEGER,
            primaryKey: true,
            references: {
              model: 'keywords',
              key: 'keyword_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          profile_keyword_id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: false,
            type: DataType.INTEGER,
          },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // create profiles_languages junction table
      await queryInterface.createTable(
        { tableName: 'profiles_languages', schema: 'profile' },
        {
          profile_language_id: {
            type: DataType.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          profile_id: {
            type: DataType.INTEGER,
            references: {
              model: 'profiles',
              key: 'profile_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          language_id: {
            type: DataType.INTEGER,
            references: {
              model: 'languages',
              key: 'language_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          proficiency: {
            type: DataType.INTEGER,
            allowNull: false,
            validate: {
              min: 1,
              max: 6,
            },
          },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      await queryInterface.createTable(
        { tableName: 'cvs', schema: 'profile' },
        {
          cv_id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: DataType.INTEGER,
          },
          profile_id: {
            type: DataType.INTEGER,
            references: {
              model: { tableName: 'profiles', schema: 'profile' },
              key: 'profile_id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          created_at: { type: DataType.DATE, allowNull: false },
          updated_at: { type: DataType.DATE, allowNull: false },
        },
        { transaction }
      );

      // await queryInterface.addColumn(
      //   { tableName: 'cvs', schema: 'profile' },
      //   'profile_id',
      //   {
      //     type: DataType.INTEGER,
      //     references: {
      //       model: { tableName: 'profiles', schema: 'profile' },
      //       key: 'profile_id',
      //     },
      //     onUpdate: 'CASCADE',
      //     onDelete: 'CASCADE',
      //   },
      //   { transaction }
      // );

      // Create search vector trigger and index. By this, profiles can be searched by
      // their keywords, skills and interests.
      // Code is repetitive because DELETE has to be handled separatly
      // GENERATED COLUMN pattern like in job_postings does not work here because of subqueries
      await queryInterface.sequelize.query(
        /*sql*/ `
        CREATE OR REPLACE FUNCTION profile_vector_update() RETURNS trigger AS $$
        BEGIN
          IF TG_OP = 'DELETE' THEN
            UPDATE profile.profiles
            SET tsvector =
              setweight(to_tsvector('german', coalesce((SELECT string_agg(title, ' ') FROM profile.profiles_keywords INNER JOIN profile.keywords ON profile.profiles_keywords.keyword_id = profile.keywords.keyword_id WHERE profile.profiles_keywords.profile_id = OLD.profile_id), '')), 'A') ||
              setweight(to_tsvector('german', coalesce((SELECT string_agg(title, ' ') FROM profile.profiles_skills INNER JOIN profile.skills ON profile.profiles_skills.skill_id = profile.skills.skill_id WHERE profile.profiles_skills.profile_id = OLD.profile_id), '')), 'B') ||
              setweight(to_tsvector('german', coalesce((SELECT string_agg(title, ' ') FROM profile.profiles_interests INNER JOIN profile.interests ON profile.profiles_interests.interest_id = profile.interests.interest_id WHERE profile.profiles_interests.profile_id = OLD.profile_id), '')), 'B')
            WHERE profile_id = OLD.profile_id;
            RETURN OLD;
          ELSE
            UPDATE profile.profiles
            SET tsvector =
              setweight(to_tsvector('german', coalesce((SELECT string_agg(title, ' ') FROM profile.profiles_keywords INNER JOIN profile.keywords ON profile.profiles_keywords.keyword_id = profile.keywords.keyword_id WHERE profile.profiles_keywords.profile_id = NEW.profile_id), '')), 'A') ||
              setweight(to_tsvector('german', coalesce((SELECT string_agg(title, ' ') FROM profile.profiles_skills INNER JOIN profile.skills ON profile.profiles_skills.skill_id = profile.skills.skill_id WHERE profile.profiles_skills.profile_id = NEW.profile_id), '')), 'B') ||
              setweight(to_tsvector('german', coalesce((SELECT string_agg(title, ' ') FROM profile.profiles_interests INNER JOIN profile.interests ON profile.profiles_interests.interest_id = profile.interests.interest_id WHERE profile.profiles_interests.profile_id = NEW.profile_id), '')), 'B')
            WHERE profile_id = NEW.profile_id;
            RETURN NEW;
          END IF;
        END
        $$ LANGUAGE plpgsql;
      
        CREATE TRIGGER profiles_keywords_vector_update_trigger
        AFTER INSERT OR UPDATE OR DELETE ON profile.profiles_keywords
        FOR EACH ROW EXECUTE FUNCTION profile_vector_update();

        CREATE TRIGGER profiles_skills_vector_update_trigger
        AFTER INSERT OR UPDATE OR DELETE ON profile.profiles_skills
        FOR EACH ROW EXECUTE FUNCTION profile_vector_update();
      
        CREATE TRIGGER profiles_interests_vector_update_trigger
        AFTER INSERT OR UPDATE OR DELETE ON profile.profiles_interests
        FOR EACH ROW EXECUTE FUNCTION profile_vector_update();

        CREATE INDEX profiles_tsvector_idx ON profile.profiles USING gin(tsvector gin_trgm_ops);
        `,
        { transaction }
      );

      // Create default tsquery for every profile. This is for initializing the job search page.
      // TODO: stop words need to be customized (e.g. IT is not working)
      await queryInterface.sequelize.query(
        /*sql*/ `
CREATE OR REPLACE FUNCTION profile_query_update() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE profile.profiles
    SET tsquery =
    to_tsquery('german', NULLIF(coalesce(
      (SELECT string_agg(replace(title, ' ', '|'), '|') 
       FROM profile.profiles_keywords 
       INNER JOIN profile.keywords 
       ON profile.profiles_keywords.keyword_id = profile.keywords.keyword_id 
       WHERE profile.profiles_keywords.profile_id = OLD.profile_id), ''), ''))
    WHERE profile_id = OLD.profile_id;
    RETURN OLD;
  ELSE
    UPDATE profile.profiles
    SET tsquery =
    to_tsquery('german', NULLIF(coalesce(
      (SELECT string_agg(replace(title, ' ', '|'), '|') 
       FROM profile.profiles_keywords 
       INNER JOIN profile.keywords 
       ON profile.profiles_keywords.keyword_id = profile.keywords.keyword_id 
       WHERE profile.profiles_keywords.profile_id = NEW.profile_id), ''), ''))
    WHERE profile_id = NEW.profile_id;
    RETURN NEW;
  END IF;
END
$$ LANGUAGE plpgsql;
      
        CREATE TRIGGER profiles_keywords_query_update_trigger
        AFTER INSERT OR UPDATE OR DELETE ON profile.profiles_keywords
        FOR EACH ROW EXECUTE FUNCTION profile_query_update();

        CREATE INDEX profiles_tsquery_idx ON profile.profiles USING gin(tsquery gin_trgm_ops);
        `,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
  }
};

export const down: Migration = async ({
  context: { queryInterface, sequelize, DataType },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable(
        { tableName: 'profiles_links', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'profiles_skills', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'profiles_interests', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'profiles_keywords', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'profiles_languages', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'goals', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'socialmedia', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'skills', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'interests', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'languages', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'cvs', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropTable(
        { tableName: 'profiles', schema: 'profile' },
        { transaction, cascade: true }
      );
      await queryInterface.dropFunction('profile_query_update', [], {
        transaction,
      });
      await queryInterface.dropFunction('profile_vector_update', [], {
        transaction,
      });
      await queryInterface.dropSchema('profile', { transaction });
    });
  } catch (error) {
    console.error(error);
  }
};
