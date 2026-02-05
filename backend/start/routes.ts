/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'

const ProfileController = () => import('#controllers/profile_controller')
const JobsController = () => import('#controllers/jobs_controller')
const AnalysisController = () => import('#controllers/analysis_controller')
const ApplyController = () => import('#controllers/apply_controller')

router.get('/api/profile', [ProfileController, 'show'])
router.post('/api/profile', [ProfileController, 'store'])

router.post('/api/jobs/scrape', [JobsController, 'scrape'])
router.get('/api/jobs', [JobsController, 'index'])
router.get('/api/jobs/:id', [JobsController, 'show'])
router.post('/api/jobs/:id/apply', [ApplyController, 'apply'])

router.get('/api/analysis/:jobId', [AnalysisController, 'show'])
router.get('/api/field-mapping/:jobId', [AnalysisController, 'showFieldMapping'])
