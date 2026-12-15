import React from 'react'
import { motion } from 'framer-motion'
import { FaReact, FaNodeJs, FaHtml5, FaCss3Alt, FaJs, FaGitAlt, FaGithub, FaDatabase } from 'react-icons/fa'
import { SiTypescript, SiNextdotjs, SiExpress, SiMongodb, SiMysql, SiTailwindcss, SiPostman, SiVisualstudiocode, SiBootstrap, SiFigma, SiOpenai, SiShadow, SiFirebase, SiGoogleanalytics, SiDocker, SiDigitalocean, SiFastapi, SiPython } from 'react-icons/si'
import SkillGlobe from './SkillGlobe'
import ShootingStars from './ShootingStars'

const Skills = () => {
  const skillCategories = [
    {
      title: 'Frontend Technologies',
      skills: [
        { name: 'React', icon: FaReact, color: '#61DAFB', percentage: 70 },
        { name: 'Next.js', icon: SiNextdotjs, color: '#000000', percentage: 65 },
        { name: 'TypeScript', icon: SiTypescript, color: '#3178C6', percentage: 80 },
        { name: 'JavaScript', icon: FaJs, color: '#F7DF1E', percentage: 75 },
        { name: 'HTML5', icon: FaHtml5, color: '#E34F26', percentage: 95 },
        { name: 'CSS3', icon: FaCss3Alt, color: '#1572B6', percentage: 90 },
        { name: 'Tailwind CSS', icon: SiTailwindcss, color: '#06B6D4', percentage: 75 },
        { name: 'Shadcn UI', icon: SiShadow, color: '#000000', percentage: 75 },
      ]
    },
    {
      title: 'Backend Technologies',
      skills: [
        { name: 'Node.js', icon: FaNodeJs, color: '#339933', percentage: 85 },
        { name: 'Express.js', icon: SiExpress, color: '#000000', percentage: 80 },
        { name: 'MySQL', icon: SiMysql, color: '#4479A1', percentage: 80 },
        { name: 'Database Design', icon: FaDatabase, color: '#336791', percentage: 90 },
      ]
    },
    {
      title: 'Tools & Others',
      skills: [
        // { name: 'Git', icon: FaGitAlt, color: '#F05032', percentage: 90 },
        { name: 'GitHub', icon: FaGithub, color: '#181717', percentage: 85 },
        { name: 'VS Code', icon: SiVisualstudiocode, color: '#007ACC', percentage: 95 },
        { name: 'Postman', icon: SiPostman, color: '#FF6C37', percentage: 85 },
        { name: 'Figma', icon: SiFigma, color: '#F24E1E', percentage: 70 },
        { name: 'OpenAI', icon: SiOpenai, color: '#000000', percentage: 95 },
        // { name: 'Firebase', icon: SiFirebase, color: '#FFCA28', percentage: 75 },
        // { name: 'Google Analytics', icon: SiGoogleanalytics, color: '#FFCA28', percentage: 60 },
        // { name: 'Docker', icon: SiDocker, color: '#2496ED', percentage: 65 },
        // { name: 'DigitalOcean', icon: SiDigitalocean, color: '#007596', percentage: 70 }
      ]
    }
  ]

  const allSkills = skillCategories.flatMap((category) => category.skills)

  return (
    <section
      id="skills"
      className="section-padding relative overflow-hidden bg-gray-50"
    >
      {/* Twinkling stars and shooting stars behind the Earth */}
      <ShootingStars />
      <div className="container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            My <span className="text-gradient">Skills</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Here are the technologies and tools I work with to bring ideas to life
          </p>
        </motion.div>

        <div className="mx-auto max-w-xl">
          {/* The Earth, circled by every skill */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <SkillGlobe skills={allSkills} />
            <p className="mt-4 text-sm text-gray-500">
              Drag to spin the globe &middot;{' '}
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-accent" /> Based in Phnom Penh, Cambodia
              </span>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Skills
