from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from .models import Profile, Skill, Education, WorkExperience, Portfolio

class ProfileInline(admin.StackedInline):
    model = Profile
    can_delete = False
    verbose_name_plural = 'Profile'
    fk_name = 'user'

class CustomUserAdmin(UserAdmin):
    inlines = (ProfileInline,)
    list_display = ('username', 'email', 'first_name', 'last_name', 'is_staff', 'get_user_type')
    list_select_related = ('profile',)
    
    def get_user_type(self, instance):
        try:
            return instance.profile.user_type
        except:
            return None
    get_user_type.short_description = 'User Type'
    
    def get_inline_instances(self, request, obj=None):
        if not obj:
            return []
        return super(CustomUserAdmin, self).get_inline_instances(request, obj)

# Register models
admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)

@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ('name',)
    search_fields = ('name',)

@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = ('profile', 'institution', 'degree', 'field_of_study', 'start_date', 'end_date', 'current')
    list_filter = ('current',)
    search_fields = ('institution', 'degree', 'field_of_study')
    date_hierarchy = 'start_date'

@admin.register(WorkExperience)
class WorkExperienceAdmin(admin.ModelAdmin):
    list_display = ('profile', 'company', 'position', 'location', 'start_date', 'end_date', 'current')
    list_filter = ('current',)
    search_fields = ('company', 'position', 'location')
    date_hierarchy = 'start_date'

@admin.register(Portfolio)
class PortfolioAdmin(admin.ModelAdmin):
    list_display = ('profile', 'title', 'created_at')
    search_fields = ('title', 'description')
    date_hierarchy = 'created_at'
